
import { useState } from "react";
import { useMonthlyExpenses } from "../hooks/useMonthlyExpenses";
import {
  getCurrentMonthKey,
  getPreviousMonthKey,
} from "../utils/monthUtilities";

import {
  calculateMonthTotalAmount,
  formatAmountAsCurrency,
  groupExpensesByCategory,
} from "../utils/expenseCalculations";

import MonthSlider from "../components/MonthSlider";
import AddExpenseForm from "../components/AddExpenseForm";
import ExpenseCategoryList from "../components/ExpenseCategoryList";
import "./ExpensePage.css";

export default function ExpensePage({ loggedInUser }) {
  const [selectedMonthKey, setSelectedMonthKey] = useState(
    getCurrentMonthKey()
  );

  const {
    expenseEntriesForSelectedMonth,
    allExpenseEntries,
    isLoadingExpenses,
    expenseErrorMessage,
    addExpenseEntry,
    deleteExpenseEntry,
  } = useMonthlyExpenses(loggedInUser.userId, selectedMonthKey);

  // Allow adding and deleting only for current and previous months
  const currentMonthKey = getCurrentMonthKey();
  const previousMonthKey = getPreviousMonthKey();

  const canModifyExpenses =
    selectedMonthKey === currentMonthKey ||
    selectedMonthKey === previousMonthKey;

  const categoryGroups = groupExpensesByCategory(
    expenseEntriesForSelectedMonth
  );

  const monthTotalAmount = calculateMonthTotalAmount(
    expenseEntriesForSelectedMonth
  );

  const existingCategoryNames = [
    ...new Set(
      allExpenseEntries.map((expense) => expense.categoryName)
    ),
  ];

  return (
    <div className="page-stack">
      <MonthSlider
        selectedMonthKey={selectedMonthKey}
        onMonthChange={setSelectedMonthKey}
      />

      <section className="card expense-total-card">
        <p className="expense-total-card__label">
          Total this month
        </p>

        <p className="expense-total-card__amount">
          {formatAmountAsCurrency(monthTotalAmount)}
        </p>
      </section>

      {/* Show Add Expense only for current and previous months */}
      {canModifyExpenses && (
        <AddExpenseForm
          selectedMonthKey={selectedMonthKey}
          existingCategoryNames={existingCategoryNames}
          onAddExpense={addExpenseEntry}
        />
      )}

      {expenseErrorMessage && (
        <p className="error-message">{expenseErrorMessage}</p>
      )}

      {isLoadingExpenses ? (
        <p className="loading-message">Loading expenses...</p>
      ) : (
        <ExpenseCategoryList
          categoryGroups={categoryGroups}
          onDeleteExpenseEntry={deleteExpenseEntry}
          canDeleteExpenses={canModifyExpenses}
        />
      )}
    </div>
  );
}
