from fastapi import APIRouter, Depends, HTTPException, Query, status, Response
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from typing import List, Optional
from datetime import datetime, date, timedelta
import io
import csv

from app.core.database import get_db
from app.models.models import User, FarmTransaction, FarmBudget, TransactionType
from app.schemas.schemas import (
    TransactionCreate, TransactionUpdate, TransactionOut,
    BudgetCreate, BudgetUpdate, BudgetOut,
    FinancialSummary, CropProfitabilityItem, CategoryBreakdownItem
)
from app.api.deps import get_current_user

router = APIRouter(prefix="/finance", tags=["Farm Finance & Expense Tracker"])

# ==================== TRANSACTION CRUD ====================

@router.post("/transactions", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    tx_in: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Records an expense or income transaction tied strictly to the authenticated user.
    Validates amount > 0 and transaction_type.
    """
    if tx_in.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transaction amount must be greater than zero."
        )

    new_tx = FarmTransaction(
        user_id=current_user.id,
        transaction_type=TransactionType(tx_in.transaction_type),
        title=tx_in.title.strip(),
        amount=round(float(tx_in.amount), 2),
        category=tx_in.category.strip().lower(),
        transaction_date=tx_in.transaction_date,
        farm_field=tx_in.farm_field.strip() if tx_in.farm_field else None,
        associated_crop=tx_in.associated_crop.strip() if tx_in.associated_crop else None,
        quantity=tx_in.quantity,
        unit=tx_in.unit.strip() if tx_in.unit else None,
        vendor_buyer=tx_in.vendor_buyer.strip() if tx_in.vendor_buyer else None,
        payment_method=tx_in.payment_method.strip() if tx_in.payment_method else None,
        notes=tx_in.notes.strip() if tx_in.notes else None,
        is_estimate=tx_in.is_estimate
    )
    db.add(new_tx)
    db.commit()
    db.refresh(new_tx)
    return new_tx


@router.get("/transactions", response_model=List[TransactionOut])
def get_transactions(
    transaction_type: Optional[str] = Query(None, pattern="^(expense|income)$"),
    category: Optional[str] = Query(None),
    associated_crop: Optional[str] = Query(None),
    farm_field: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    sort_by: str = Query("date_desc", pattern="^(date_desc|date_asc|amount_desc|amount_asc)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns user-owned transactions with flexible filtering by type, category, crop, date range, and keyword search.
    """
    query = db.query(FarmTransaction).filter(FarmTransaction.user_id == current_user.id)

    if transaction_type:
        query = query.filter(FarmTransaction.transaction_type == TransactionType(transaction_type))
    if category and category != "all":
        query = query.filter(FarmTransaction.category == category.lower().strip())
    if associated_crop and associated_crop != "all":
        query = query.filter(FarmTransaction.associated_crop.ilike(f"%{associated_crop.strip()}%"))
    if farm_field and farm_field != "all":
        query = query.filter(FarmTransaction.farm_field.ilike(f"%{farm_field.strip()}%"))
    if start_date:
        query = query.filter(FarmTransaction.transaction_date >= start_date)
    if end_date:
        query = query.filter(FarmTransaction.transaction_date <= end_date)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                FarmTransaction.title.ilike(s),
                FarmTransaction.notes.ilike(s),
                FarmTransaction.vendor_buyer.ilike(s),
                FarmTransaction.category.ilike(s)
            )
        )

    # Sorting
    if sort_by == "date_desc":
        query = query.order_by(FarmTransaction.transaction_date.desc(), FarmTransaction.id.desc())
    elif sort_by == "date_asc":
        query = query.order_by(FarmTransaction.transaction_date.asc(), FarmTransaction.id.asc())
    elif sort_by == "amount_desc":
        query = query.order_by(FarmTransaction.amount.desc())
    elif sort_by == "amount_asc":
        query = query.order_by(FarmTransaction.amount.asc())

    return query.offset(skip).limit(limit).all()


@router.get("/transactions/{transaction_id}", response_model=TransactionOut)
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(FarmTransaction).filter(
        FarmTransaction.id == transaction_id,
        FarmTransaction.user_id == current_user.id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found or unauthorized.")
    return tx


@router.put("/transactions/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    tx_update: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(FarmTransaction).filter(
        FarmTransaction.id == transaction_id,
        FarmTransaction.user_id == current_user.id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found or unauthorized.")

    if tx_update.amount is not None:
        if tx_update.amount <= 0:
            raise HTTPException(status_code=400, detail="Amount must be greater than zero.")
        tx.amount = round(float(tx_update.amount), 2)
    if tx_update.title is not None:
        tx.title = tx_update.title.strip()
    if tx_update.category is not None:
        tx.category = tx_update.category.strip().lower()
    if tx_update.transaction_date is not None:
        tx.transaction_date = tx_update.transaction_date
    if tx_update.farm_field is not None:
        tx.farm_field = tx_update.farm_field.strip() if tx_update.farm_field else None
    if tx_update.associated_crop is not None:
        tx.associated_crop = tx_update.associated_crop.strip() if tx_update.associated_crop else None
    if tx_update.quantity is not None:
        tx.quantity = tx_update.quantity
    if tx_update.unit is not None:
        tx.unit = tx_update.unit.strip() if tx_update.unit else None
    if tx_update.vendor_buyer is not None:
        tx.vendor_buyer = tx_update.vendor_buyer.strip() if tx_update.vendor_buyer else None
    if tx_update.payment_method is not None:
        tx.payment_method = tx_update.payment_method.strip() if tx_update.payment_method else None
    if tx_update.notes is not None:
        tx.notes = tx_update.notes.strip() if tx_update.notes else None
    if tx_update.is_estimate is not None:
        tx.is_estimate = tx_update.is_estimate

    tx.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(FarmTransaction).filter(
        FarmTransaction.id == transaction_id,
        FarmTransaction.user_id == current_user.id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found or unauthorized.")
    db.delete(tx)
    db.commit()
    return None


# ==================== SUMMARY & ANALYTICS ====================

@router.get("/summary", response_model=FinancialSummary)
def get_financial_summary(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    associated_crop: Optional[str] = Query(None),
    farm_field: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Computes real server-side financial indicators: Total Expenses, Total Income,
    Net Profit/Loss, and Monthly Spending for the active user.
    """
    base_q = db.query(FarmTransaction).filter(FarmTransaction.user_id == current_user.id)
    if start_date:
        base_q = base_q.filter(FarmTransaction.transaction_date >= start_date)
    if end_date:
        base_q = base_q.filter(FarmTransaction.transaction_date <= end_date)
    if associated_crop and associated_crop != "all":
        base_q = base_q.filter(FarmTransaction.associated_crop.ilike(f"%{associated_crop.strip()}%"))
    if farm_field and farm_field != "all":
        base_q = base_q.filter(FarmTransaction.farm_field.ilike(f"%{farm_field.strip()}%"))

    # Total expenses (actual recorded)
    exp_sum = base_q.filter(
        FarmTransaction.transaction_type == TransactionType.EXPENSE
    ).with_entities(func.coalesce(func.sum(FarmTransaction.amount), 0.0)).scalar()

    # Total income (actual received: is_estimate == False)
    inc_sum = base_q.filter(
        FarmTransaction.transaction_type == TransactionType.INCOME,
        FarmTransaction.is_estimate == False
    ).with_entities(func.coalesce(func.sum(FarmTransaction.amount), 0.0)).scalar()

    # Estimated income (pending/unpaid sales)
    est_inc_sum = base_q.filter(
        FarmTransaction.transaction_type == TransactionType.INCOME,
        FarmTransaction.is_estimate == True
    ).with_entities(func.coalesce(func.sum(FarmTransaction.amount), 0.0)).scalar()

    # Current month's spending
    now = datetime.utcnow()
    month_start = datetime(now.year, now.month, 1)
    monthly_spending = db.query(FarmTransaction).filter(
        FarmTransaction.user_id == current_user.id,
        FarmTransaction.transaction_type == TransactionType.EXPENSE,
        FarmTransaction.transaction_date >= month_start
    ).with_entities(func.coalesce(func.sum(FarmTransaction.amount), 0.0)).scalar()

    total_count = base_q.count()

    return FinancialSummary(
        total_income=round(float(inc_sum), 2),
        total_expense=round(float(exp_sum), 2),
        net_profit=round(float(inc_sum - exp_sum), 2),
        monthly_spending=round(float(monthly_spending), 2),
        estimated_income=round(float(est_inc_sum), 2),
        currency="INR",
        currency_symbol="₹",
        start_date=start_date.isoformat() if start_date else None,
        end_date=end_date.isoformat() if end_date else None,
        transaction_count=total_count
    )


@router.get("/crop-profitability", response_model=List[CropProfitabilityItem])
def get_crop_profitability(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Computes per-crop income, expenses, and net profit from actual transactions.
    Excludes unallocated transactions without associated_crop.
    """
    q = db.query(FarmTransaction).filter(
        FarmTransaction.user_id == current_user.id,
        FarmTransaction.associated_crop != None,
        FarmTransaction.associated_crop != ""
    )
    if start_date:
        q = q.filter(FarmTransaction.transaction_date >= start_date)
    if end_date:
        q = q.filter(FarmTransaction.transaction_date <= end_date)

    transactions = q.all()

    crop_data = {}
    for tx in transactions:
        crop = tx.associated_crop.strip().title()
        if crop not in crop_data:
            crop_data[crop] = {"expenses": 0.0, "income": 0.0, "count": 0}

        if tx.transaction_type == TransactionType.EXPENSE:
            crop_data[crop]["expenses"] += tx.amount
        elif tx.transaction_type == TransactionType.INCOME and not tx.is_estimate:
            crop_data[crop]["income"] += tx.amount
        crop_data[crop]["count"] += 1

    results = []
    for crop, vals in crop_data.items():
        exp = round(vals["expenses"], 2)
        inc = round(vals["income"], 2)
        net = round(inc - exp, 2)
        margin = round((net / inc * 100), 1) if inc > 0 else (-100.0 if exp > 0 else 0.0)
        status_lbl = "profitable" if net > 0 else ("loss" if net < 0 else "breakeven")
        results.append(CropProfitabilityItem(
            crop_name=crop,
            total_expenses=exp,
            total_income=inc,
            net_profit=net,
            profit_margin_pct=margin,
            status=status_lbl,
            transaction_count=vals["count"]
        ))

    results.sort(key=lambda x: x.net_profit, reverse=True)
    return results


@router.get("/category-breakdown", response_model=List[CategoryBreakdownItem])
def get_category_breakdown(
    transaction_type: str = Query("expense", pattern="^(expense|income)$"),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    associated_crop: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Computes spending or earnings breakdown by category.
    """
    q = db.query(FarmTransaction).filter(
        FarmTransaction.user_id == current_user.id,
        FarmTransaction.transaction_type == TransactionType(transaction_type)
    )
    if transaction_type == "income":
        q = q.filter(FarmTransaction.is_estimate == False)
    if start_date:
        q = q.filter(FarmTransaction.transaction_date >= start_date)
    if end_date:
        q = q.filter(FarmTransaction.transaction_date <= end_date)
    if associated_crop and associated_crop != "all":
        q = q.filter(FarmTransaction.associated_crop.ilike(f"%{associated_crop.strip()}%"))

    grouped = q.with_entities(
        FarmTransaction.category,
        func.sum(FarmTransaction.amount).label("total"),
        func.count(FarmTransaction.id).label("count")
    ).group_by(FarmTransaction.category).all()

    total_sum = sum(g.total for g in grouped) if grouped else 0.0

    items = []
    for g in grouped:
        pct = round((g.total / total_sum * 100), 1) if total_sum > 0 else 0.0
        items.append(CategoryBreakdownItem(
            category=g.category.replace("_", " ").title(),
            total_amount=round(float(g.total), 2),
            percentage=pct,
            count=g.count
        ))

    items.sort(key=lambda x: x.total_amount, reverse=True)
    return items


# ==================== BUDGET PLANNING ====================

@router.post("/budgets", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def create_budget(
    b_in: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if b_in.budget_limit <= 0:
        raise HTTPException(status_code=400, detail="Budget limit must be greater than zero.")

    new_b = FarmBudget(
        user_id=current_user.id,
        budget_period=b_in.budget_period,
        period_label=b_in.period_label.strip(),
        category=b_in.category.strip().lower() if b_in.category else None,
        associated_crop=b_in.associated_crop.strip() if b_in.associated_crop else None,
        budget_limit=round(float(b_in.budget_limit), 2),
        warning_threshold_pct=b_in.warning_threshold_pct,
        notes=b_in.notes.strip() if b_in.notes else None
    )
    db.add(new_b)
    db.commit()
    db.refresh(new_b)
    return _populate_budget_usage(new_b, db)


@router.get("/budgets", response_model=List[BudgetOut])
def get_budgets(
    period_label: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q = db.query(FarmBudget).filter(FarmBudget.user_id == current_user.id)
    if period_label:
        q = q.filter(FarmBudget.period_label == period_label.strip())
    budgets = q.order_by(FarmBudget.id.desc()).all()
    return [_populate_budget_usage(b, db) for b in budgets]


@router.delete("/budgets/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    b = db.query(FarmBudget).filter(
        FarmBudget.id == budget_id,
        FarmBudget.user_id == current_user.id
    ).first()
    if not b:
        raise HTTPException(status_code=404, detail="Budget record not found.")
    db.delete(b)
    db.commit()
    return None


def _populate_budget_usage(budget: FarmBudget, db: Session) -> BudgetOut:
    """Calculates actual spent amount matching budget scope."""
    q = db.query(FarmTransaction).filter(
        FarmTransaction.user_id == budget.user_id,
        FarmTransaction.transaction_type == TransactionType.EXPENSE
    )
    if budget.category:
        q = q.filter(FarmTransaction.category == budget.category.lower().strip())
    if budget.associated_crop:
        q = q.filter(FarmTransaction.associated_crop.ilike(f"%{budget.associated_crop.strip()}%"))

    # Period filtering
    if budget.budget_period == "monthly" and len(budget.period_label) == 7:  # "YYYY-MM"
        try:
            year, month = map(int, budget.period_label.split("-"))
            start = datetime(year, month, 1)
            end = datetime(year + 1, 1, 1) if month == 12 else datetime(year, month + 1, 1)
            q = q.filter(FarmTransaction.transaction_date >= start, FarmTransaction.transaction_date < end)
        except ValueError:
            pass

    spent = q.with_entities(func.coalesce(func.sum(FarmTransaction.amount), 0.0)).scalar() or 0.0
    spent = round(float(spent), 2)
    remaining = round(budget.budget_limit - spent, 2)
    used_pct = round((spent / budget.budget_limit * 100), 1) if budget.budget_limit > 0 else 0.0

    return BudgetOut(
        id=budget.id,
        user_id=budget.user_id,
        budget_period=budget.budget_period,
        period_label=budget.period_label,
        category=budget.category,
        associated_crop=budget.associated_crop,
        budget_limit=budget.budget_limit,
        warning_threshold_pct=budget.warning_threshold_pct,
        notes=budget.notes,
        spent_amount=spent,
        remaining_amount=remaining,
        used_percentage=used_pct,
        is_warning=used_pct >= budget.warning_threshold_pct and used_pct <= 100.0,
        is_exceeded=used_pct > 100.0,
        created_at=budget.created_at
    )


# ==================== CSV EXPORT ====================

@router.get("/export-csv")
def export_transactions_csv(
    transaction_type: Optional[str] = Query(None, pattern="^(expense|income)$"),
    category: Optional[str] = Query(None),
    associated_crop: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates a secure, filtered CSV download containing only the authenticated user's records.
    """
    query = db.query(FarmTransaction).filter(FarmTransaction.user_id == current_user.id)
    if transaction_type:
        query = query.filter(FarmTransaction.transaction_type == TransactionType(transaction_type))
    if category and category != "all":
        query = query.filter(FarmTransaction.category == category.lower().strip())
    if associated_crop and associated_crop != "all":
        query = query.filter(FarmTransaction.associated_crop.ilike(f"%{associated_crop.strip()}%"))
    if start_date:
        query = query.filter(FarmTransaction.transaction_date >= start_date)
    if end_date:
        query = query.filter(FarmTransaction.transaction_date <= end_date)

    transactions = query.order_by(FarmTransaction.transaction_date.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Transaction ID", "Date", "Type", "Title", "Category", "Amount (INR)",
        "Farm / Field", "Associated Crop", "Quantity", "Unit", "Vendor / Buyer",
        "Payment Method", "Status / Estimate", "Notes"
    ])

    for tx in transactions:
        writer.writerow([
            tx.id,
            tx.transaction_date.strftime("%Y-%m-%d"),
            tx.transaction_type.value.upper(),
            tx.title,
            tx.category.replace("_", " ").title(),
            f"{tx.amount:.2f}",
            tx.farm_field or "-",
            tx.associated_crop or "-",
            tx.quantity if tx.quantity is not None else "-",
            tx.unit or "-",
            tx.vendor_buyer or "-",
            tx.payment_method or "-",
            "Estimated / Pending" if tx.is_estimate else "Completed / Received",
            tx.notes or "-"
        ])

    csv_data = output.getvalue()
    filename = f"agrivanta_finance_{current_user.name.replace(' ', '_').lower()}_{datetime.utcnow().strftime('%Y%m%d')}.csv"

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
