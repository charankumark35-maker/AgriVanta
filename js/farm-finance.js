/**
 * AgriVanta — Farm Finance & Expense Tracker Engine
 * Full-featured offline-first financial ledger, KPI dashboard, crop profitability,
 * budget threshold warnings, visual analytics, and CSV report export.
 */

(function () {
  'use strict';

  // ─── Default Pre-seeded Ledger Data ──────────────────────────
  const SEED_TRANSACTIONS = [
    {
      id: 101,
      type: 'expense',
      title: 'Basmati Paddy Seedlings (Hybrid PK-19)',
      amount: 14500,
      category: 'Seeds & Seedlings',
      crop_name: 'Paddy',
      field_name: 'Field A (6.5 Acres)',
      transaction_date: getOffsetDateString(-28),
      quantity: 50,
      unit: 'kg',
      vendor: 'Kaveri Agri Seed Hub',
      payment_method: 'UPI / Online',
      notes: 'Certified high-germination seed bags for nursery bed',
      is_estimate: false,
      created_at: new Date(Date.now() - 28 * 86400000).toISOString()
    },
    {
      id: 102,
      type: 'expense',
      title: 'Urea & DAP Basal Fertilizers',
      amount: 18400,
      category: 'Fertilizers',
      crop_name: 'Paddy',
      field_name: 'Field A (6.5 Acres)',
      transaction_date: getOffsetDateString(-22),
      quantity: 12,
      unit: 'bags (50kg)',
      vendor: 'IFFCO Farmers Co-Op',
      payment_method: 'Bank Transfer',
      notes: 'Basal application prior to transplanting',
      is_estimate: false,
      created_at: new Date(Date.now() - 22 * 86400000).toISOString()
    },
    {
      id: 103,
      type: 'expense',
      title: 'F1 Hybrid Tomato Seedlings',
      amount: 8200,
      category: 'Seeds & Seedlings',
      crop_name: 'Tomato',
      field_name: 'Field B (3.5 Acres)',
      transaction_date: getOffsetDateString(-19),
      quantity: 4500,
      unit: 'plants',
      vendor: 'GreenGrow Nursery Tech',
      payment_method: 'Cash',
      notes: 'Bacterial wilt resistant variety seedlings',
      is_estimate: false,
      created_at: new Date(Date.now() - 19 * 86400000).toISOString()
    },
    {
      id: 104,
      type: 'expense',
      title: 'Transplanting & Field Preparation Labour',
      amount: 16500,
      category: 'Labour & Wages',
      crop_name: 'Paddy',
      field_name: 'Field A (6.5 Acres)',
      transaction_date: getOffsetDateString(-14),
      quantity: 22,
      unit: 'mandays',
      vendor: 'Rural Workers Syndicate',
      payment_method: 'Cash',
      notes: 'Line transplanting team for 6.5 acres',
      is_estimate: false,
      created_at: new Date(Date.now() - 14 * 86400000).toISOString()
    },
    {
      id: 105,
      type: 'expense',
      title: 'Tractor Diesel for Land Leveling & Puddling',
      amount: 7200,
      category: 'Fuel & Electricity',
      crop_name: 'Paddy',
      field_name: 'Field A (6.5 Acres)',
      transaction_date: getOffsetDateString(-11),
      quantity: 75,
      unit: 'Liters',
      vendor: 'Indian Oil Retail Outlet',
      payment_method: 'UPI / Online',
      notes: 'Deep rotavator and laser leveling diesel',
      is_estimate: false,
      created_at: new Date(Date.now() - 11 * 86400000).toISOString()
    },
    {
      id: 106,
      type: 'expense',
      title: 'Neem Cake & Bio-Organic Micronutrient Sprays',
      amount: 6400,
      category: 'Pesticides & Protection',
      crop_name: 'Tomato',
      field_name: 'Field B (3.5 Acres)',
      transaction_date: getOffsetDateString(-7),
      quantity: 8,
      unit: 'bottles (1L)',
      vendor: 'AgroBio Solutions',
      payment_method: 'UPI / Online',
      notes: 'Preventive pest deterrent & leaf tonic',
      is_estimate: false,
      created_at: new Date(Date.now() - 7 * 86400000).toISOString()
    },
    {
      id: 107,
      type: 'expense',
      title: 'Drip Irrigation Filter Cleaning & Lateral Spares',
      amount: 3800,
      category: 'Irrigation & Water',
      crop_name: 'Tomato',
      field_name: 'Field B (3.5 Acres)',
      transaction_date: getOffsetDateString(-4),
      quantity: 1,
      unit: 'service kit',
      vendor: 'Jain Drip Spares Depot',
      payment_method: 'Cash',
      notes: 'Screen filter replacement and emitter flushing',
      is_estimate: false,
      created_at: new Date(Date.now() - 4 * 86400000).toISOString()
    },
    {
      id: 108,
      type: 'income',
      title: 'Early Tomato First Harvest Crates Sale',
      amount: 46500,
      category: 'Crop Sales',
      crop_name: 'Tomato',
      field_name: 'Field B (3.5 Acres)',
      transaction_date: getOffsetDateString(-3),
      quantity: 155,
      unit: 'crates (20kg)',
      vendor: 'Warangal Agricultural APMC Market',
      payment_method: 'Bank Transfer',
      notes: 'Grade-A red ripe tomatoes sold at ₹15/kg average auction rate',
      is_estimate: false,
      created_at: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    {
      id: 109,
      type: 'income',
      title: 'Mill Contract Advance for Basmati Paddy Harvest',
      amount: 65000,
      category: 'Crop Sales',
      crop_name: 'Paddy',
      field_name: 'Field A (6.5 Acres)',
      transaction_date: getOffsetDateString(-1),
      quantity: 1,
      unit: 'contract advance',
      vendor: 'Sri Lakshmi Modern Rice Industries',
      payment_method: 'Bank Transfer',
      notes: 'Signed procurement agreement with minimum guaranteed floor price',
      is_estimate: false,
      created_at: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    {
      id: 110,
      type: 'expense',
      title: 'Solar Inverter Annual Maintenance Fee',
      amount: 2500,
      category: 'Machinery & Equipment',
      crop_name: '',
      field_name: 'Farmstead Central',
      transaction_date: getOffsetDateString(-18),
      quantity: 1,
      unit: 'service',
      vendor: 'SunAgro Solar Care',
      payment_method: 'UPI / Online',
      notes: 'Farm-wide general power maintenance (unallocated)',
      is_estimate: false,
      created_at: new Date(Date.now() - 18 * 86400000).toISOString()
    }
  ];

  const SEED_BUDGETS = [
    {
      id: 1,
      name: 'Kharif Total Farm Budget',
      target_type: 'total',
      target_value: '',
      amount_limit: 140000,
      period: 'this_season',
      warning_threshold: 80
    },
    {
      id: 2,
      name: 'Fertilizers & Soil Nutrition',
      target_type: 'category',
      target_value: 'Fertilizers',
      amount_limit: 25000,
      period: 'this_season',
      warning_threshold: 80
    },
    {
      id: 3,
      name: 'Field Labour & Weeding Budget',
      target_type: 'category',
      target_value: 'Labour & Wages',
      amount_limit: 30000,
      period: 'this_season',
      warning_threshold: 80
    },
    {
      id: 4,
      name: 'Paddy Crop Cultivation Cap',
      target_type: 'crop',
      target_value: 'Paddy',
      amount_limit: 75000,
      period: 'this_season',
      warning_threshold: 80
    }
  ];

  // Helper date function
  function getOffsetDateString(dayOffset) {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return d.toISOString().split('T')[0];
  }

  // ─── Currency Formatter (INR default) ─────────────────────────
  function formatINR(val, includeDecimals = false) {
    const num = Number(val) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: includeDecimals ? 2 : 0,
      maximumFractionDigits: includeDecimals ? 2 : 0
    }).format(num);
  }

  // ─── Application State ────────────────────────────────────────
  const state = {
    transactions: [],
    budgets: [],
    activeFilterPeriod: 'this_month',
    customStartDate: '',
    customEndDate: '',
    searchQuery: '',
    filterType: 'all',
    filterCategory: 'all',
    filterCrop: 'all',
    sortField: 'transaction_date',
    sortOrder: 'desc',
    currentPage: 1,
    pageSize: 8,
    activeEditingTxId: null,
    charts: {
      incomeExpense: null,
      categoryDoughnut: null
    }
  };

  // ─── Storage Layer: LocalStorage with API Sync ────────────────
  const STORAGE_KEYS = {
    TX: 'agrivanta_farm_transactions_v2',
    BUDGETS: 'agrivanta_farm_budgets_v2'
  };

  function loadLocalState() {
    try {
      const storedTx = localStorage.getItem(STORAGE_KEYS.TX);
      state.transactions = storedTx ? JSON.parse(storedTx) : SEED_TRANSACTIONS;

      const storedBudgets = localStorage.getItem(STORAGE_KEYS.BUDGETS);
      state.budgets = storedBudgets ? JSON.parse(storedBudgets) : SEED_BUDGETS;
    } catch (e) {
      console.warn('Error reading from localStorage ledger:', e);
      state.transactions = SEED_TRANSACTIONS;
      state.budgets = SEED_BUDGETS;
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(state.transactions));
      localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(state.budgets));
    } catch (e) {
      console.warn('Error saving to localStorage ledger:', e);
    }
  }

  // Attempt backend API sync if reachable
  async function syncWithBackend() {
    if (!window.AgriAPI || !window.AgriAPI.getToken()) return;
    try {
      const apiTx = await window.AgriAPI.getTransactions({ limit: 100 });
      if (Array.isArray(apiTx) && apiTx.length > 0) {
        state.transactions = apiTx;
        saveLocalState();
      }
      const apiBudgets = await window.AgriAPI.getBudgets();
      if (Array.isArray(apiBudgets) && apiBudgets.length > 0) {
        state.budgets = apiBudgets;
        saveLocalState();
      }
    } catch (err) {
      console.info('Backend API running in local-first mode:', err.message);
    }
  }

  // ─── Date Range Evaluation ───────────────────────────────────
  function getDateRange(period, customStart, customEnd) {
    const now = new Date();
    let startDate = null;
    let endDate = null;

    if (period === 'this_month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    } else if (period === 'last_month') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    } else if (period === 'this_season') {
      // Indian Agricultural Seasons: Kharif (Jun-Oct), Rabi (Nov-Mar), Zaid (Apr-May)
      const m = now.getMonth(); // 0-indexed
      let sYear = now.getFullYear();
      let sMonth = 5; // default June
      let eYear = now.getFullYear();
      let eMonth = 9; // October

      if (m >= 5 && m <= 9) {
        // Kharif (June - Oct)
        sMonth = 5;
        eMonth = 9;
      } else if (m >= 10 || m <= 2) {
        // Rabi (Nov - March)
        sMonth = 10;
        sYear = m >= 10 ? now.getFullYear() : now.getFullYear() - 1;
        eMonth = 2;
        eYear = m >= 10 ? now.getFullYear() + 1 : now.getFullYear();
      } else {
        // Zaid (April - May)
        sMonth = 3;
        eMonth = 4;
      }
      startDate = new Date(sYear, sMonth, 1);
      endDate = new Date(eYear, eMonth + 1, 0, 23, 59, 59);
    } else if (period === 'this_year') {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    } else if (period === 'custom') {
      if (customStart) startDate = new Date(customStart + 'T00:00:00');
      if (customEnd) endDate = new Date(customEnd + 'T23:59:59');
    }

    return { startDate, endDate };
  }

  function isDateInRange(dateStr, range) {
    if (!dateStr) return false;
    const txDate = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00'));
    if (range.startDate && txDate < range.startDate) return false;
    if (range.endDate && txDate > range.endDate) return false;
    return true;
  }

  // ─── Calculation Engines ──────────────────────────────────────
  function calculateSummary(period, customStart, customEnd) {
    const range = getDateRange(period, customStart, customEnd);
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    let totalExpenses = 0;
    let totalIncome = 0;
    let pendingEstimates = 0;
    let monthlySpending = 0;
    let expenseTxCount = 0;
    let incomeTxCount = 0;

    state.transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const inRange = isDateInRange(tx.transaction_date, range);

      if (inRange) {
        if (tx.type === 'expense') {
          totalExpenses += amt;
          expenseTxCount++;
        } else if (tx.type === 'income') {
          if (tx.is_estimate) {
            pendingEstimates += amt;
          } else {
            totalIncome += amt;
            incomeTxCount++;
          }
        }
      }

      // Monthly spending calculation: expenses in current calendar month
      if (tx.type === 'expense') {
        const txDate = new Date(tx.transaction_date + (tx.transaction_date.includes('T') ? '' : 'T12:00:00'));
        if (txDate >= currentMonthStart && txDate <= currentMonthEnd) {
          monthlySpending += amt;
        }
      }
    });

    const netProfit = totalIncome - totalExpenses;
    return {
      totalExpenses,
      totalIncome,
      netProfit,
      monthlySpending,
      pendingEstimates,
      expenseTxCount,
      incomeTxCount
    };
  }

  function calculateCropProfitability(period, customStart, customEnd) {
    const range = getDateRange(period, customStart, customEnd);
    const map = {};

    state.transactions.forEach((tx) => {
      const crop = (tx.crop_name || '').trim();
      if (!crop) return; // Unallocated expenses excluded as per rule #7

      if (!isDateInRange(tx.transaction_date, range)) return;

      if (!map[crop]) {
        map[crop] = {
          crop_name: crop,
          expenses: 0,
          income: 0,
          pending_estimates: 0,
          transaction_count: 0
        };
      }

      const amt = Number(tx.amount) || 0;
      map[crop].transaction_count++;

      if (tx.type === 'expense') {
        map[crop].expenses += amt;
      } else if (tx.type === 'income') {
        if (tx.is_estimate) {
          map[crop].pending_estimates += amt;
        } else {
          map[crop].income += amt;
        }
      }
    });

    return Object.values(map).map((item) => {
      const net = item.income - item.expenses;
      let status = 'Breakeven';
      if (net > 0) status = 'Profitable';
      else if (net < 0) status = 'Loss';

      return {
        ...item,
        net_profit: net,
        status: status,
        roi_percentage: item.expenses > 0 ? ((net / item.expenses) * 100).toFixed(1) : (item.income > 0 ? 100 : 0)
      };
    }).sort((a, b) => b.net_profit - a.net_profit);
  }

  function calculateCategoryBreakdown(period, customStart, customEnd) {
    const range = getDateRange(period, customStart, customEnd);
    const catMap = {};

    state.transactions.forEach((tx) => {
      if (tx.type !== 'expense') return;
      if (!isDateInRange(tx.transaction_date, range)) return;

      const cat = tx.category || 'Other Expenses';
      const amt = Number(tx.amount) || 0;
      catMap[cat] = (catMap[cat] || 0) + amt;
    });

    const total = Object.values(catMap).reduce((acc, v) => acc + v, 0);
    return Object.entries(catMap)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? ((amount / total) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  function calculateMonthlyTrends() {
    // Last 6 calendar months
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short' });
      months.push({ key, label, year: d.getFullYear(), month: d.getMonth(), expenses: 0, income: 0 });
    }

    state.transactions.forEach((tx) => {
      const txDate = new Date(tx.transaction_date + (tx.transaction_date.includes('T') ? '' : 'T12:00:00'));
      const amt = Number(tx.amount) || 0;

      months.forEach((m) => {
        if (txDate.getFullYear() === m.year && txDate.getMonth() === m.month) {
          if (tx.type === 'expense') {
            m.expenses += amt;
          } else if (tx.type === 'income' && !tx.is_estimate) {
            m.income += amt;
          }
        }
      });
    });

    return months;
  }

  function evaluateBudgetUsage() {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    return state.budgets.map((b) => {
      let spent = 0;
      const limit = Number(b.amount_limit) || 1;
      const threshold = Number(b.warning_threshold) || 80;

      state.transactions.forEach((tx) => {
        if (tx.type !== 'expense') return;

        // Check target filter
        if (b.target_type === 'category' && tx.category !== b.target_value) return;
        if (b.target_type === 'crop' && (tx.crop_name || '').toLowerCase() !== (b.target_value || '').toLowerCase()) return;

        // Check period
        const txDate = new Date(tx.transaction_date + (tx.transaction_date.includes('T') ? '' : 'T12:00:00'));
        if (b.period === 'this_month') {
          if (txDate < currentMonthStart || txDate > currentMonthEnd) return;
        }

        spent += Number(tx.amount) || 0;
      });

      const percentage = (spent / limit) * 100;
      const remaining = Math.max(0, limit - spent);
      const isExceeded = spent >= limit;
      const isWarning = !isExceeded && percentage >= threshold;

      return {
        ...b,
        spent,
        remaining,
        percentage: Math.min(percentage, 100),
        actual_percentage: percentage,
        isWarning,
        isExceeded
      };
    });
  }

  // ─── UI Rendering Components ──────────────────────────────────
  function renderAll() {
    renderSummaryCards();
    renderBudgetAlerts();
    renderChartsAndInsights();
    renderCropProfitability();
    renderBudgets();
    renderTransactionsTable();
  }

  function renderSummaryCards() {
    const summary = calculateSummary(
      state.activeFilterPeriod,
      state.customStartDate,
      state.customEndDate
    );

    const totalExpensesEl = document.getElementById('kpiTotalExpenses');
    const totalIncomeEl = document.getElementById('kpiTotalIncome');
    const netProfitEl = document.getElementById('kpiNetProfit');
    const monthlySpendingEl = document.getElementById('kpiMonthlySpending');
    const netProfitBadgeEl = document.getElementById('kpiNetProfitBadge');
    const expenseMetaEl = document.getElementById('kpiExpenseMeta');
    const incomeMetaEl = document.getElementById('kpiIncomeMeta');

    if (totalExpensesEl) totalExpensesEl.textContent = formatINR(summary.totalExpenses);
    if (totalIncomeEl) totalIncomeEl.textContent = formatINR(summary.totalIncome);
    if (monthlySpendingEl) monthlySpendingEl.textContent = formatINR(summary.monthlySpending);

    if (netProfitEl) {
      netProfitEl.textContent = formatINR(Math.abs(summary.netProfit));
      if (summary.netProfit < 0) {
        netProfitEl.textContent = '- ' + netProfitEl.textContent;
      }
    }

    if (netProfitBadgeEl) {
      if (summary.netProfit > 0) {
        netProfitBadgeEl.className = 'kpi-badge profit';
        netProfitBadgeEl.innerHTML = '<i class="fa-solid fa-arrow-trend-up"></i> Profitable';
      } else if (summary.netProfit < 0) {
        netProfitBadgeEl.className = 'kpi-badge loss';
        netProfitBadgeEl.innerHTML = '<i class="fa-solid fa-arrow-trend-down"></i> Net Deficit';
      } else {
        netProfitBadgeEl.className = 'kpi-badge neutral';
        netProfitBadgeEl.innerHTML = '<i class="fa-solid fa-minus"></i> Breakeven';
      }
    }

    if (expenseMetaEl) {
      expenseMetaEl.textContent = `${summary.expenseTxCount} recorded expenses`;
    }
    if (incomeMetaEl) {
      incomeMetaEl.textContent = summary.pendingEstimates > 0 
        ? `${summary.incomeTxCount} received • ${formatINR(summary.pendingEstimates)} pending`
        : `${summary.incomeTxCount} realized income entries`;
    }
  }

  function renderBudgetAlerts() {
    const container = document.getElementById('budgetAlertsContainer');
    if (!container) return;

    const budgetEvaluations = evaluateBudgetUsage();
    const alerts = [];

    budgetEvaluations.forEach((b) => {
      if (b.isExceeded) {
        alerts.push(`
          <div class="budget-alert-banner danger">
            <div class="alert-message-wrap">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <span><strong>Budget Exceeded:</strong> "${b.name}" has surpassed the set limit of ${formatINR(b.amount_limit)} by ${formatINR(b.spent - b.amount_limit)} (${b.actual_percentage.toFixed(0)}% used).</span>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.FarmFinance.openBudgetModal()">Adjust Limit</button>
          </div>
        `);
      } else if (b.isWarning) {
        alerts.push(`
          <div class="budget-alert-banner warning">
            <div class="alert-message-wrap">
              <i class="fa-solid fa-circle-exclamation"></i>
              <span><strong>Threshold Alert:</strong> "${b.name}" spending has reached ${b.actual_percentage.toFixed(0)}% of the ${formatINR(b.amount_limit)} limit (${formatINR(b.remaining)} remaining).</span>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.FarmFinance.openBudgetModal()">Review Budget</button>
          </div>
        `);
      }
    });

    container.innerHTML = alerts.join('');
  }

  function renderCropProfitability() {
    const tbody = document.getElementById('cropProfitTbody');
    if (!tbody) return;

    const list = calculateCropProfitability(
      state.activeFilterPeriod,
      state.customStartDate,
      state.customEndDate
    );

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; padding: 28px; color: var(--agri-text-muted);">
            <i class="fa-solid fa-seedling" style="font-size: 1.5rem; color:#8fa396; margin-bottom: 8px; display:block;"></i>
            No crop-specific expenses or income recorded in this period.<br>
            <small>Assign crops when creating transactions to enable automated field margin analytics.</small>
          </td>
        </tr>
      `;
      return;
    }

    const rows = list.map((item) => {
      let badgeClass = 'breakeven';
      let badgeIcon = 'fa-minus';
      if (item.status === 'Profitable') {
        badgeClass = 'profitable';
        badgeIcon = 'fa-arrow-up';
      } else if (item.status === 'Loss') {
        badgeClass = 'loss';
        badgeIcon = 'fa-arrow-down';
      }

      const netFormatted = (item.net_profit < 0 ? '- ' : '') + formatINR(Math.abs(item.net_profit));

      return `
        <tr>
          <td>
            <div class="crop-name-cell">
              <div class="crop-icon-chip"><i class="fa-solid fa-wheat-awn"></i></div>
              <div>
                <strong>${escapeHtml(item.crop_name)}</strong>
                <div style="font-size:0.75rem; color:var(--agri-text-muted);">${item.transaction_count} transactions</div>
              </div>
            </div>
          </td>
          <td style="color:#b91c1c; font-weight:600;">${formatINR(item.expenses)}</td>
          <td style="color:#15803d; font-weight:600;">${formatINR(item.income)}</td>
          <td style="font-weight:700; color: ${item.net_profit >= 0 ? '#15803d' : '#b91c1c'};">${netFormatted}</td>
          <td style="text-align: right;">
            <span class="profit-pill ${badgeClass}">
              <i class="fa-solid ${badgeIcon}"></i> ${item.status} (${item.roi_percentage}%)
            </span>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = rows.join('');
  }

  function renderBudgets() {
    const container = document.getElementById('budgetsContainer');
    if (!container) return;

    const list = evaluateBudgetUsage();

    if (list.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding: 24px; color: var(--agri-text-muted); font-size: 0.85rem;">
          No active farm budgets. Click <strong>+ Set Budget</strong> to set seasonal spending thresholds.
        </div>
      `;
      return;
    }

    const cards = list.map((b) => {
      let progressClass = 'normal';
      if (b.isExceeded) progressClass = 'danger';
      else if (b.isWarning) progressClass = 'warning';

      return `
        <div class="budget-track-card">
          <div class="budget-card-title-row">
            <span class="budget-title-wrap">
              <i class="fa-solid fa-bullseye" style="color:var(--agri-primary); margin-right:6px;"></i>
              ${escapeHtml(b.name)}
            </span>
            <div style="display:flex; align-items:center; gap:6px;">
              <span class="budget-period-badge">${b.period.replace('_', ' ')}</span>
              <button type="button" class="btn-icon-only danger" style="width:24px; height:24px; font-size:0.7rem;" title="Delete Budget" onclick="window.FarmFinance.deleteBudget(${b.id})">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="budget-amounts-row">
            <span>Spent: <strong>${formatINR(b.spent)}</strong></span>
            <span>Limit: <strong>${formatINR(b.amount_limit)}</strong></span>
          </div>
          <div class="budget-progress-track">
            <div class="budget-progress-bar ${progressClass}" style="width: ${b.percentage}%;"></div>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.74rem; color:var(--agri-text-muted); margin-top:4px;">
            <span>${b.actual_percentage.toFixed(0)}% Utilized</span>
            <span>${formatINR(b.remaining)} remaining</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = cards.join('');
  }

  function renderTransactionsTable() {
    const tbody = document.getElementById('txTbody');
    const mobileContainer = document.getElementById('mobileTxCards');
    const totalCountEl = document.getElementById('txTotalCount');
    const pageIndicatorEl = document.getElementById('txPageIndicator');
    const prevBtn = document.getElementById('txPrevBtn');
    const nextBtn = document.getElementById('txNextBtn');

    if (!tbody && !mobileContainer) return;

    // Filter transactions
    let filtered = state.transactions.filter((tx) => {
      // Type filter
      if (state.filterType !== 'all' && tx.type !== state.filterType) return false;

      // Category filter
      if (state.filterCategory !== 'all' && tx.category !== state.filterCategory) return false;

      // Crop filter
      if (state.filterCrop !== 'all' && (tx.crop_name || '').toLowerCase() !== state.filterCrop.toLowerCase()) return false;

      // Date range filter
      const range = getDateRange(
        state.activeFilterPeriod,
        state.customStartDate,
        state.customEndDate
      );
      if (!isDateInRange(tx.transaction_date, range)) return false;

      // Search query filter
      if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase();
        const matchesTitle = (tx.title || '').toLowerCase().includes(q);
        const matchesCrop = (tx.crop_name || '').toLowerCase().includes(q);
        const matchesField = (tx.field_name || '').toLowerCase().includes(q);
        const matchesVendor = (tx.vendor || '').toLowerCase().includes(q);
        const matchesNotes = (tx.notes || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesCrop && !matchesField && !matchesVendor && !matchesNotes) return false;
      }

      return true;
    });

    // Sort transactions
    filtered.sort((a, b) => {
      let valA = a[state.sortField];
      let valB = b[state.sortField];

      if (state.sortField === 'amount') {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      } else if (state.sortField === 'transaction_date') {
        valA = new Date(valA || 0).getTime();
        valB = new Date(valB || 0).getTime();
      }

      if (valA < valB) return state.sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return state.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    if (totalCountEl) totalCountEl.textContent = `${filtered.length} records`;

    // Pagination
    const totalPages = Math.ceil(filtered.length / state.pageSize) || 1;
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIndex = (state.currentPage - 1) * state.pageSize;
    const paginatedItems = filtered.slice(startIndex, startIndex + state.pageSize);

    if (pageIndicatorEl) {
      pageIndicatorEl.textContent = `Page ${state.currentPage} of ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = state.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = state.currentPage >= totalPages;

    // Desktop Table
    if (tbody) {
      if (paginatedItems.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 42px 20px; color: var(--agri-text-muted);">
              <i class="fa-solid fa-receipt" style="font-size: 2rem; color: #cbdad0; margin-bottom: 12px; display: block;"></i>
              <strong>No transactions found matching the selected filters.</strong><br>
              <span style="font-size: 0.82rem;">Adjust date range or add your first farm expense or crop revenue.</span>
            </td>
          </tr>
        `;
      } else {
        const rows = paginatedItems.map((tx) => {
          const isIncome = tx.type === 'income';
          const typeBadge = isIncome
            ? `<span class="tx-type-tag income"><i class="fa-solid fa-arrow-down-left"></i> Income</span>`
            : `<span class="tx-type-tag expense"><i class="fa-solid fa-arrow-up-right"></i> Expense</span>`;

          const cropChip = tx.crop_name
            ? `<span class="tx-crop-tag"><i class="fa-solid fa-wheat-awn"></i> ${escapeHtml(tx.crop_name)}</span>`
            : `<span style="color:#94a3b8; font-size:0.75rem;">—</span>`;

          const estimateBadge = tx.is_estimate
            ? `<span class="tx-estimate-tag" title="Payment pending confirmation">Estimate</span>`
            : '';

          const amountFormatted = (isIncome ? '+ ' : '- ') + formatINR(tx.amount);
          const amountClass = isIncome ? 'income' : 'expense';

          return `
            <tr>
              <td>${formatDateDisplay(tx.transaction_date)}</td>
              <td>${typeBadge}</td>
              <td>
                <div class="tx-title-cell">
                  ${escapeHtml(tx.title)} ${estimateBadge}
                </div>
                <div style="font-size:0.75rem; color:var(--agri-text-muted);">
                  ${escapeHtml(tx.category || '')} ${tx.field_name ? '• ' + escapeHtml(tx.field_name) : ''}
                </div>
              </td>
              <td>${cropChip}</td>
              <td style="font-size:0.8rem; color:var(--agri-text-muted);">${escapeHtml(tx.vendor || tx.payment_method || '—')}</td>
              <td class="tx-amount-cell ${amountClass}">${amountFormatted}</td>
              <td class="tx-actions-cell">
                <button type="button" class="btn-icon-only" title="View Details" onclick="window.FarmFinance.viewTransactionDetails(${tx.id})">
                  <i class="fa-solid fa-eye"></i>
                </button>
                <button type="button" class="btn-icon-only" title="Edit Transaction" onclick="window.FarmFinance.editTransaction(${tx.id})">
                  <i class="fa-solid fa-pencil"></i>
                </button>
                <button type="button" class="btn-icon-only danger" title="Delete Transaction" onclick="window.FarmFinance.confirmDeleteTransaction(${tx.id})">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          `;
        });
        tbody.innerHTML = rows.join('');
      }
    }

    // Mobile Cards View
    if (mobileContainer) {
      if (paginatedItems.length === 0) {
        mobileContainer.innerHTML = `
          <div class="mobile-tx-card" style="text-align: center; color: var(--agri-text-muted); padding: 24px;">
            No transactions found.
          </div>
        `;
      } else {
        const cards = paginatedItems.map((tx) => {
          const isIncome = tx.type === 'income';
          const amountClass = isIncome ? 'income' : 'expense';
          const amountFormatted = (isIncome ? '+ ' : '- ') + formatINR(tx.amount);

          return `
            <div class="mobile-tx-card">
              <div class="mobile-tx-top">
                <span class="tx-type-tag ${isIncome ? 'income' : 'expense'}">${isIncome ? 'Income' : 'Expense'}</span>
                <span class="tx-amount-cell ${amountClass}" style="font-size: 1rem;">${amountFormatted}</span>
              </div>
              <strong style="color:var(--agri-primary-dark); font-size:0.92rem; display:block; margin-bottom:4px;">${escapeHtml(tx.title)}</strong>
              <div class="mobile-tx-meta">
                <span><i class="fa-regular fa-calendar"></i> ${formatDateDisplay(tx.transaction_date)}</span>
                ${tx.crop_name ? `<span><i class="fa-solid fa-wheat-awn"></i> ${escapeHtml(tx.crop_name)}</span>` : ''}
                <span><i class="fa-solid fa-tag"></i> ${escapeHtml(tx.category || '')}</span>
              </div>
              <div class="mobile-tx-bottom">
                <small style="color:var(--agri-text-muted);">${escapeHtml(tx.vendor || tx.payment_method || '—')}</small>
                <div>
                  <button type="button" class="btn-icon-only" style="width:28px; height:28px;" onclick="window.FarmFinance.viewTransactionDetails(${tx.id})"><i class="fa-solid fa-eye"></i></button>
                  <button type="button" class="btn-icon-only" style="width:28px; height:28px;" onclick="window.FarmFinance.editTransaction(${tx.id})"><i class="fa-solid fa-pencil"></i></button>
                  <button type="button" class="btn-icon-only danger" style="width:28px; height:28px;" onclick="window.FarmFinance.confirmDeleteTransaction(${tx.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            </div>
          `;
        });
        mobileContainer.innerHTML = cards.join('');
      }
    }
  }

  function renderChartsAndInsights() {
    renderInsights();
    renderChartJs();
  }

  function renderInsights() {
    const container = document.getElementById('financeInsightsContainer');
    if (!container) return;

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    let curMonthExpense = 0;
    let prevMonthExpense = 0;
    const catMapThisMonth = {};

    state.transactions.forEach((tx) => {
      if (tx.type !== 'expense') return;
      const txDate = new Date(tx.transaction_date + (tx.transaction_date.includes('T') ? '' : 'T12:00:00'));
      const amt = Number(tx.amount) || 0;

      if (txDate >= currentMonthStart && txDate <= currentMonthEnd) {
        curMonthExpense += amt;
        catMapThisMonth[tx.category] = (catMapThisMonth[tx.category] || 0) + amt;
      } else if (txDate >= prevMonthStart && txDate <= prevMonthEnd) {
        prevMonthExpense += amt;
      }
    });

    // 1. Highest Expense Category this month
    let topCat = 'None';
    let topCatAmt = 0;
    Object.entries(catMapThisMonth).forEach(([k, v]) => {
      if (v > topCatAmt) {
        topCat = k;
        topCatAmt = v;
      }
    });

    // 2. Spending change vs previous month
    let spendingChangeText = 'No prior month baseline recorded.';
    if (prevMonthExpense > 0) {
      const diff = curMonthExpense - prevMonthExpense;
      const pct = Math.abs((diff / prevMonthExpense) * 100).toFixed(0);
      if (diff > 0) {
        spendingChangeText = `Spending increased by +${pct}% compared to last month.`;
      } else if (diff < 0) {
        spendingChangeText = `Spending decreased by -${pct}% compared to last month (good conservation).`;
      } else {
        spendingChangeText = `Spending is equal to last month.`;
      }
    }

    // 3. Top profitable crop
    const crops = calculateCropProfitability('this_season', '', '');
    let topCropText = 'No crop sales recorded yet.';
    if (crops.length > 0 && crops[0].net_profit > 0) {
      topCropText = `<strong>${escapeHtml(crops[0].crop_name)}</strong> is leading with net gain of ${formatINR(crops[0].net_profit)}.`;
    }

    container.innerHTML = `
      <div class="insight-item">
        <div class="insight-icon-box"><i class="fa-solid fa-pie-chart"></i></div>
        <div class="insight-text-wrap">
          <h5>Highest Spending Category</h5>
          <p>${topCat !== 'None' ? `<strong>${topCat}</strong> (${formatINR(topCatAmt)}) this month.` : 'No expenses recorded this month.'}</p>
        </div>
      </div>
      <div class="insight-item">
        <div class="insight-icon-box" style="background:#fef3c7; color:#d97706;"><i class="fa-solid fa-arrow-trend-up"></i></div>
        <div class="insight-text-wrap">
          <h5>Month-over-Month Velocity</h5>
          <p>${spendingChangeText}</p>
        </div>
      </div>
      <div class="insight-item">
        <div class="insight-icon-box"><i class="fa-solid fa-medal"></i></div>
        <div class="insight-text-wrap">
          <h5>Top Profitable Crop</h5>
          <p>${topCropText}</p>
        </div>
      </div>
    `;
  }

  function renderChartJs() {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not loaded. Skipping chart draw.');
      return;
    }

    // 1. Monthly Trends Chart (Income vs Expense)
    const trendCtx = document.getElementById('incomeExpenseChartCanvas');
    if (trendCtx) {
      const trends = calculateMonthlyTrends();
      const labels = trends.map((t) => t.label);
      const incomeData = trends.map((t) => t.income);
      const expenseData = trends.map((t) => t.expenses);

      if (state.charts.incomeExpense) {
        state.charts.incomeExpense.destroy();
      }

      state.charts.incomeExpense = new Chart(trendCtx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Farm Revenue (₹)',
              data: incomeData,
              backgroundColor: '#10b981',
              borderRadius: 6,
              barPercentage: 0.6
            },
            {
              label: 'Expenses (₹)',
              data: expenseData,
              backgroundColor: '#ef4444',
              borderRadius: 6,
              barPercentage: 0.6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { font: { family: 'Inter', size: 12, weight: '500' } }
            },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  return ` ${ctx.dataset.label}: ${formatINR(ctx.raw)}`;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function (val) {
                  return '₹' + val.toLocaleString('en-IN');
                }
              },
              grid: { color: '#f0f4f1' }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      });
    }

    // 2. Category Doughnut Chart
    const catCtx = document.getElementById('categoryBreakdownChartCanvas');
    if (catCtx) {
      const breakdown = calculateCategoryBreakdown(
        state.activeFilterPeriod,
        state.customStartDate,
        state.customEndDate
      );

      const labels = breakdown.map((b) => b.category);
      const data = breakdown.map((b) => b.amount);
      const colors = [
        '#15803d', '#2d6a4f', '#0284c7', '#d97706', '#9333ea',
        '#059669', '#dc2626', '#e11d48', '#ca8a04', '#475569', '#64748b'
      ];

      if (state.charts.categoryDoughnut) {
        state.charts.categoryDoughnut.destroy();
      }

      state.charts.categoryDoughnut = new Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels: labels.length ? labels : ['No recorded expenses'],
          datasets: [
            {
              data: data.length ? data : [1],
              backgroundColor: data.length ? colors.slice(0, data.length) : ['#e2ece5'],
              borderWidth: 2,
              borderColor: '#ffffff'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { boxWidth: 12, font: { family: 'Inter', size: 11 } }
            },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  if (!data.length) return ' No expense data';
                  return ` ${ctx.label}: ${formatINR(ctx.raw)}`;
                }
              }
            }
          },
          cutout: '68%'
        }
      });
    }
  }

  // ─── Modal Operations ─────────────────────────────────────────
  function openExpenseModal(editId = null) {
    state.activeEditingTxId = editId;
    const modal = document.getElementById('expenseModal');
    const titleEl = document.getElementById('expenseModalTitle');
    const form = document.getElementById('expenseForm');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('expenseDateInput').value = new Date().toISOString().split('T')[0];

    if (editId) {
      const tx = state.transactions.find((t) => t.id === editId);
      if (tx) {
        titleEl.innerHTML = '<i class="fa-solid fa-pencil"></i> Edit Expense Record';
        document.getElementById('expenseTitleInput').value = tx.title || '';
        document.getElementById('expenseAmountInput').value = tx.amount || '';
        document.getElementById('expenseCategorySelect').value = tx.category || 'Other Expenses';
        document.getElementById('expenseDateInput').value = tx.transaction_date || '';
        document.getElementById('expenseFieldInput').value = tx.field_name || '';
        document.getElementById('expenseCropSelect').value = tx.crop_name || '';
        document.getElementById('expenseQtyInput').value = tx.quantity || '';
        document.getElementById('expenseUnitInput').value = tx.unit || '';
        document.getElementById('expenseVendorInput').value = tx.vendor || '';
        document.getElementById('expensePaymentMethodSelect').value = tx.payment_method || 'Cash';
        document.getElementById('expenseNotesInput').value = tx.notes || '';
      }
    } else {
      titleEl.innerHTML = '<i class="fa-solid fa-minus-circle" style="color:#b91c1c;"></i> Add Farm Expense';
    }

    modal.classList.add('open');
  }

  function openIncomeModal(editId = null) {
    state.activeEditingTxId = editId;
    const modal = document.getElementById('incomeModal');
    const titleEl = document.getElementById('incomeModalTitle');
    const form = document.getElementById('incomeForm');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('incomeDateInput').value = new Date().toISOString().split('T')[0];

    if (editId) {
      const tx = state.transactions.find((t) => t.id === editId);
      if (tx) {
        titleEl.innerHTML = '<i class="fa-solid fa-pencil"></i> Edit Farm Income';
        document.getElementById('incomeTitleInput').value = tx.title || '';
        document.getElementById('incomeAmountInput').value = tx.amount || '';
        document.getElementById('incomeDateInput').value = tx.transaction_date || '';
        document.getElementById('incomeCropSelect').value = tx.crop_name || '';
        document.getElementById('incomeFieldInput').value = tx.field_name || '';
        document.getElementById('incomeQtyInput').value = tx.quantity || '';
        document.getElementById('incomeUnitInput').value = tx.unit || '';
        document.getElementById('incomeRateInput').value = tx.rate_per_unit || '';
        document.getElementById('incomeBuyerInput').value = tx.vendor || '';
        document.getElementById('incomeNotesInput').value = tx.notes || '';
        document.getElementById('incomeIsEstimateCheckbox').checked = Boolean(tx.is_estimate);
      }
    } else {
      titleEl.innerHTML = '<i class="fa-solid fa-plus-circle" style="color:#15803d;"></i> Record Farm Revenue';
    }

    modal.classList.add('open');
  }

  function openBudgetModal() {
    const modal = document.getElementById('budgetModal');
    if (modal) modal.classList.add('open');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('open');
    state.activeEditingTxId = null;
  }

  // ─── CRUD Actions ─────────────────────────────────────────────
  async function handleExpenseSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('expenseTitleInput').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmountInput').value);
    const category = document.getElementById('expenseCategorySelect').value;
    const date = document.getElementById('expenseDateInput').value;

    if (!title) {
      showToast('Please enter an expense title.', true);
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid positive expense amount.', true);
      return;
    }
    if (!date) {
      showToast('Please select a transaction date.', true);
      return;
    }

    const payload = {
      type: 'expense',
      title,
      amount,
      category,
      transaction_date: date,
      field_name: document.getElementById('expenseFieldInput').value.trim() || null,
      crop_name: document.getElementById('expenseCropSelect').value.trim() || null,
      quantity: parseFloat(document.getElementById('expenseQtyInput').value) || null,
      unit: document.getElementById('expenseUnitInput').value.trim() || null,
      vendor: document.getElementById('expenseVendorInput').value.trim() || null,
      payment_method: document.getElementById('expensePaymentMethodSelect').value || null,
      notes: document.getElementById('expenseNotesInput').value.trim() || null,
      is_estimate: false
    };

    if (state.activeEditingTxId) {
      // Edit existing
      const idx = state.transactions.findIndex((t) => t.id === state.activeEditingTxId);
      if (idx !== -1) {
        state.transactions[idx] = { ...state.transactions[idx], ...payload };
        showToast('Expense record updated successfully.');
      }
      if (window.AgriAPI && window.AgriAPI.getToken()) {
        try {
          await window.AgriAPI.updateTransaction(state.activeEditingTxId, payload);
        } catch (err) {
          console.warn('API update fallback to local ledger');
        }
      }
    } else {
      // Create new
      const newTx = {
        ...payload,
        id: Date.now(),
        created_at: new Date().toISOString()
      };
      state.transactions.unshift(newTx);
      showToast('New expense recorded successfully.');

      if (window.AgriAPI && window.AgriAPI.getToken()) {
        try {
          const created = await window.AgriAPI.createTransaction(payload);
          if (created && created.id) {
            newTx.id = created.id;
          }
        } catch (err) {
          console.warn('API create fallback to local ledger');
        }
      }
    }

    saveLocalState();
    closeModal('expenseModal');
    renderAll();
  }

  async function handleIncomeSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('incomeTitleInput').value.trim();
    const amount = parseFloat(document.getElementById('incomeAmountInput').value);
    const date = document.getElementById('incomeDateInput').value;

    if (!title) {
      showToast('Please enter an income description.', true);
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid positive income amount.', true);
      return;
    }
    if (!date) {
      showToast('Please select an income date.', true);
      return;
    }

    const payload = {
      type: 'income',
      title,
      amount,
      category: 'Crop Sales',
      transaction_date: date,
      field_name: document.getElementById('incomeFieldInput').value.trim() || null,
      crop_name: document.getElementById('incomeCropSelect').value.trim() || null,
      quantity: parseFloat(document.getElementById('incomeQtyInput').value) || null,
      unit: document.getElementById('incomeUnitInput').value.trim() || null,
      rate_per_unit: parseFloat(document.getElementById('incomeRateInput').value) || null,
      vendor: document.getElementById('incomeBuyerInput').value.trim() || null,
      payment_method: 'Bank Transfer',
      notes: document.getElementById('incomeNotesInput').value.trim() || null,
      is_estimate: document.getElementById('incomeIsEstimateCheckbox').checked
    };

    if (state.activeEditingTxId) {
      const idx = state.transactions.findIndex((t) => t.id === state.activeEditingTxId);
      if (idx !== -1) {
        state.transactions[idx] = { ...state.transactions[idx], ...payload };
        showToast('Income entry updated successfully.');
      }
      if (window.AgriAPI && window.AgriAPI.getToken()) {
        try {
          await window.AgriAPI.updateTransaction(state.activeEditingTxId, payload);
        } catch (err) {
          console.warn('API update fallback to local ledger');
        }
      }
    } else {
      const newTx = {
        ...payload,
        id: Date.now(),
        created_at: new Date().toISOString()
      };
      state.transactions.unshift(newTx);
      showToast('Farm revenue recorded successfully.');

      if (window.AgriAPI && window.AgriAPI.getToken()) {
        try {
          const created = await window.AgriAPI.createTransaction(payload);
          if (created && created.id) {
            newTx.id = created.id;
          }
        } catch (err) {
          console.warn('API create fallback to local ledger');
        }
      }
    }

    saveLocalState();
    closeModal('incomeModal');
    renderAll();
  }

  async function handleBudgetSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('budgetNameInput').value.trim();
    const amount = parseFloat(document.getElementById('budgetAmountInput').value);
    const targetType = document.getElementById('budgetTargetTypeSelect').value;
    const targetValue = document.getElementById('budgetTargetValueInput').value.trim();
    const period = document.getElementById('budgetPeriodSelect').value;
    const threshold = parseInt(document.getElementById('budgetThresholdInput').value, 10) || 80;

    if (!name) {
      showToast('Please enter a budget name.', true);
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid budget limit.', true);
      return;
    }

    const newBudget = {
      id: Date.now(),
      name,
      amount_limit: amount,
      target_type: targetType,
      target_value: targetValue,
      period,
      warning_threshold: threshold
    };

    state.budgets.push(newBudget);
    saveLocalState();

    if (window.AgriAPI && window.AgriAPI.getToken()) {
      try {
        await window.AgriAPI.createBudget({
          name: newBudget.name,
          target_type: newBudget.target_type,
          target_value: newBudget.target_value || null,
          amount_limit: newBudget.amount_limit,
          period: newBudget.period,
          warning_threshold: newBudget.warning_threshold
        });
      } catch (err) {
        console.warn('API budget create fallback');
      }
    }

    showToast('New budget established.');
    closeModal('budgetModal');
    renderAll();
  }

  function confirmDeleteTransaction(txId) {
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;

    if (confirm(`Are you sure you want to delete "${tx.title}" (${formatINR(tx.amount)})? This will adjust financial balances.`)) {
      state.transactions = state.transactions.filter((t) => t.id !== txId);
      saveLocalState();
      showToast('Transaction deleted.');
      if (window.AgriAPI && window.AgriAPI.getToken()) {
        window.AgriAPI.deleteTransaction(txId).catch(() => {});
      }
      renderAll();
    }
  }

  function deleteBudget(budgetId) {
    if (confirm('Delete this budget target?')) {
      state.budgets = state.budgets.filter((b) => b.id !== budgetId);
      saveLocalState();
      showToast('Budget deleted.');
      if (window.AgriAPI && window.AgriAPI.getToken()) {
        window.AgriAPI.deleteBudget(budgetId).catch(() => {});
      }
      renderAll();
    }
  }

  function editTransaction(txId) {
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;
    if (tx.type === 'expense') {
      openExpenseModal(txId);
    } else {
      openIncomeModal(txId);
    }
  }

  function viewTransactionDetails(txId) {
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;

    const modal = document.getElementById('detailsModal');
    const body = document.getElementById('detailsModalBody');
    if (!modal || !body) return;

    const isIncome = tx.type === 'income';

    body.innerHTML = `
      <div style="margin-bottom: 16px;">
        <span class="tx-type-tag ${isIncome ? 'income' : 'expense'}" style="font-size:0.8rem; padding: 4px 10px;">
          ${isIncome ? '<i class="fa-solid fa-arrow-down-left"></i> Farm Revenue' : '<i class="fa-solid fa-arrow-up-right"></i> Farm Expense'}
        </span>
        <h3 style="font-size: 1.3rem; margin-top: 8px; color: var(--agri-primary-dark);">${escapeHtml(tx.title)}</h3>
        <div style="font-size: 1.7rem; font-weight: 800; color: ${isIncome ? '#15803d' : '#b91c1c'}; margin-top: 4px;">
          ${(isIncome ? '+ ' : '- ') + formatINR(tx.amount)}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8faf8; padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--agri-border); margin-bottom: 16px;">
        <div>
          <small style="color: var(--agri-text-muted); display: block;">Transaction Date</small>
          <strong>${formatDateDisplay(tx.transaction_date)}</strong>
        </div>
        <div>
          <small style="color: var(--agri-text-muted); display: block;">Category</small>
          <strong>${escapeHtml(tx.category || 'General')}</strong>
        </div>
        <div>
          <small style="color: var(--agri-text-muted); display: block;">Cultivation Crop</small>
          <strong>${escapeHtml(tx.crop_name || 'Unallocated')}</strong>
        </div>
        <div>
          <small style="color: var(--agri-text-muted); display: block;">Plot / Field</small>
          <strong>${escapeHtml(tx.field_name || 'Not specified')}</strong>
        </div>
        <div>
          <small style="color: var(--agri-text-muted); display: block;">${isIncome ? 'Buyer / Market' : 'Vendor / Dealer'}</small>
          <strong>${escapeHtml(tx.vendor || '—')}</strong>
        </div>
        <div>
          <small style="color: var(--agri-text-muted); display: block;">Payment Instrument</small>
          <strong>${escapeHtml(tx.payment_method || 'Cash')}</strong>
        </div>
        ${tx.quantity ? `
          <div>
            <small style="color: var(--agri-text-muted); display: block;">Volume / Quantity</small>
            <strong>${tx.quantity} ${escapeHtml(tx.unit || '')}</strong>
          </div>
        ` : ''}
        ${tx.rate_per_unit ? `
          <div>
            <small style="color: var(--agri-text-muted); display: block;">Unit Price / Rate</small>
            <strong>${formatINR(tx.rate_per_unit)} / ${escapeHtml(tx.unit || 'unit')}</strong>
          </div>
        ` : ''}
      </div>

      ${tx.notes ? `
        <div style="margin-bottom: 16px;">
          <small style="color: var(--agri-text-muted); display: block; margin-bottom: 4px;">Agronomic Notes & Memo</small>
          <div style="background:#fff; border:1px solid var(--agri-border); border-radius:var(--radius-sm); padding:12px; font-size:0.86rem; color:var(--agri-text);">
            ${escapeHtml(tx.notes)}
          </div>
        </div>
      ` : ''}

      <div style="display:flex; justify-content: flex-end; gap:10px; margin-top:20px;">
        <button type="button" class="btn btn-secondary" onclick="window.FarmFinance.closeModal('detailsModal')">Close</button>
        <button type="button" class="btn btn-primary" onclick="window.FarmFinance.closeModal('detailsModal'); window.FarmFinance.editTransaction(${tx.id})">
          <i class="fa-solid fa-pencil"></i> Edit Record
        </button>
      </div>
    `;

    modal.classList.add('open');
  }

  // ─── CSV Export Functionality ─────────────────────────────────
  function exportTransactionsCSV() {
    const range = getDateRange(
      state.activeFilterPeriod,
      state.customStartDate,
      state.customEndDate
    );

    const filtered = state.transactions.filter((tx) => {
      if (state.filterType !== 'all' && tx.type !== state.filterType) return false;
      if (state.filterCategory !== 'all' && tx.category !== state.filterCategory) return false;
      if (state.filterCrop !== 'all' && (tx.crop_name || '').toLowerCase() !== state.filterCrop.toLowerCase()) return false;
      return isDateInRange(tx.transaction_date, range);
    });

    if (filtered.length === 0) {
      showToast('No records match the current filter to export.', true);
      return;
    }

    const headers = [
      'Transaction ID',
      'Date',
      'Type',
      'Title / Description',
      'Category',
      'Crop',
      'Field / Plot',
      'Amount (INR)',
      'Quantity',
      'Unit',
      'Payment Method',
      'Vendor / Buyer',
      'Is Estimate',
      'Notes'
    ];

    const rows = filtered.map((t) => [
      t.id,
      t.transaction_date,
      t.type.toUpperCase(),
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      `"${(t.crop_name || '').replace(/"/g, '""')}"`,
      `"${(t.field_name || '').replace(/"/g, '""')}"`,
      t.amount,
      t.quantity || '',
      `"${(t.unit || '').replace(/"/g, '""')}"`,
      `"${(t.payment_method || '').replace(/"/g, '""')}"`,
      `"${(t.vendor || '').replace(/"/g, '""')}"`,
      t.is_estimate ? 'YES' : 'NO',
      `"${(t.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `agrivanta_farm_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Exported ${filtered.length} transactions as CSV.`);
  }

  // ─── Utility Helpers ──────────────────────────────────────────
  function showToast(msg, isError = false) {
    let toast = document.getElementById('financeToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'financeToast';
      toast.className = 'finance-toast';
      document.body.appendChild(toast);
    }

    toast.className = 'finance-toast' + (isError ? ' error' : '');
    toast.innerHTML = `<i class="fa-solid ${isError ? 'fa-circle-xmark' : 'fa-circle-check'}"></i> <span>${escapeHtml(msg)}</span>`;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00'));
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ─── Event Listeners Initialization ───────────────────────────
  function initEvents() {
    // Period filter pills
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', function () {
        document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        this.classList.add('active');
        state.activeFilterPeriod = this.dataset.period;

        const customInputs = document.getElementById('customDateInputs');
        if (state.activeFilterPeriod === 'custom') {
          if (customInputs) customInputs.style.display = 'inline-flex';
        } else {
          if (customInputs) customInputs.style.display = 'none';
        }

        renderAll();
      });
    });

    // Custom date inputs
    const startInput = document.getElementById('customStartDateInput');
    const endInput = document.getElementById('customEndDateInput');
    if (startInput) {
      startInput.addEventListener('change', (e) => {
        state.customStartDate = e.target.value;
        renderAll();
      });
    }
    if (endInput) {
      endInput.addEventListener('change', (e) => {
        state.customEndDate = e.target.value;
        renderAll();
      });
    }

    // Search and filters
    const searchInput = document.getElementById('txSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.trim();
        state.currentPage = 1;
        renderTransactionsTable();
      });
    }

    const typeFilter = document.getElementById('txTypeFilter');
    if (typeFilter) {
      typeFilter.addEventListener('change', (e) => {
        state.filterType = e.target.value;
        state.currentPage = 1;
        renderTransactionsTable();
      });
    }

    const catFilter = document.getElementById('txCategoryFilter');
    if (catFilter) {
      catFilter.addEventListener('change', (e) => {
        state.filterCategory = e.target.value;
        state.currentPage = 1;
        renderTransactionsTable();
      });
    }

    const cropFilter = document.getElementById('txCropFilter');
    if (cropFilter) {
      cropFilter.addEventListener('change', (e) => {
        state.filterCrop = e.target.value;
        state.currentPage = 1;
        renderTransactionsTable();
      });
    }

    // Sorting
    document.querySelectorAll('.tx-data-table th[data-sort]').forEach((th) => {
      th.addEventListener('click', function () {
        const field = this.dataset.sort;
        if (state.sortField === field) {
          state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortField = field;
          state.sortOrder = 'desc';
        }
        renderTransactionsTable();
      });
    });

    // Pagination
    document.getElementById('txPrevBtn')?.addEventListener('click', () => {
      if (state.currentPage > 1) {
        state.currentPage--;
        renderTransactionsTable();
      }
    });

    document.getElementById('txNextBtn')?.addEventListener('click', () => {
      state.currentPage++;
      renderTransactionsTable();
    });

    // Forms
    document.getElementById('expenseForm')?.addEventListener('submit', handleExpenseSubmit);
    document.getElementById('incomeForm')?.addEventListener('submit', handleIncomeSubmit);
    document.getElementById('budgetForm')?.addEventListener('submit', handleBudgetSubmit);

    // Sync Farmer Profile
    if (window.AgriAPI) {
      const user = window.AgriAPI.getUser();
      if (user) {
        const nameEl = document.getElementById('topbarUserName');
        if (nameEl) nameEl.textContent = user.name || 'Farmer';
      }
    }
  }

  // ─── Public API Exposure ──────────────────────────────────────
  window.FarmFinance = {
    openExpenseModal,
    openIncomeModal,
    openBudgetModal,
    closeModal,
    viewTransactionDetails,
    editTransaction,
    confirmDeleteTransaction,
    deleteBudget,
    exportTransactionsCSV,
    formatINR,
    state
  };

  // ─── Bootstrapping ────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', async () => {
    loadLocalState();
    initEvents();
    renderAll();
    await syncWithBackend();
    renderAll();
  });
})();
