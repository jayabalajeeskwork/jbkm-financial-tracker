
import { useEffect, useMemo, useState } from "react";

import {
  subscribeToAllExpenseEntriesForUser,
} from "../services/expenseFirestoreService";

import {
  addItemCostPlan,
  deleteItemCostPlan,
  subscribeToItemCostPlans,
  updateItemCostPlan,
} from "../services/itemCostPlannerService";

const normalizeName = (name) =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

export const useItemCostPlanner = (userId) => {
  const [items, setItems] = useState([]);
  const [allExpenses, setAllExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!userId) return;

    let plannerLoaded = false;
    let expensesLoaded = false;

    const updateLoadingStatus = () => {
      if (plannerLoaded && expensesLoaded) {
        setIsLoading(false);
      }
    };

    setIsLoading(true);
    setErrorMessage("");

    const unsubscribePlanner = subscribeToItemCostPlans({
      userId,
      onItemsChanged: (savedItems) => {
        setItems(savedItems);
        plannerLoaded = true;
        updateLoadingStatus();
      },
      onLoadingError: (error) => {
        console.error(error);
        setErrorMessage("Could not load planner items.");
        setIsLoading(false);
      },
    });

    const unsubscribeExpenses = subscribeToAllExpenseEntriesForUser({
      userId,
      onExpenseEntriesChanged: (expenses) => {
        setAllExpenses(expenses);
        expensesLoaded = true;
        updateLoadingStatus();
      },
      onLoadingError: (error) => {
        console.error(error);
        setErrorMessage("Could not load expense suggestions.");
        setIsLoading(false);
      },
    });

    return () => {
      unsubscribePlanner();
      unsubscribeExpenses();
    };
  }, [userId]);

  // Group expense titles and collect their recorded dates.
  const expenseItems = useMemo(() => {
    const groupedItems = new Map();

    allExpenses.forEach((expense) => {
      const itemName = expense.categoryName?.trim();

      if (!itemName) return;

      const normalizedName = normalizeName(itemName);

      if (!groupedItems.has(normalizedName)) {
        groupedItems.set(normalizedName, {
          itemName,
          expenseDates: [],
        });
      }

      if (expense.expenseDate) {
        groupedItems
          .get(normalizedName)
          .expenseDates.push(expense.expenseDate);
      }
    });

    return Array.from(groupedItems.values())
      .map((item) => ({
        ...item,
        expenseDates: [...new Set(item.expenseDates)].sort(),
      }))
      .sort((a, b) => a.itemName.localeCompare(b.itemName));
  }, [allExpenses]);

  // Do not suggest items already saved in the planner.
  const suggestedExpenseItems = useMemo(() => {
    const savedNames = new Set(
      items.map((item) => normalizeName(item.itemName))
    );

    return expenseItems.filter(
      (item) => !savedNames.has(normalizeName(item.itemName))
    );
  }, [expenseItems, items]);

  // Add an expense-derived item or a manually entered item.
  const addItem = async (itemName, expectedPrice) => {
    const matchingExpense = expenseItems.find(
      (item) =>
        normalizeName(item.itemName) === normalizeName(itemName)
    );

    await addItemCostPlan({
      userId,
      itemName,
      expectedPrice,
      source: matchingExpense ? "expense" : "manual",
      expenseDates: matchingExpense
        ? matchingExpense.expenseDates
        : [],
    });
  };

  const updateItemPrice = async (itemId, expectedPrice) => {
    await updateItemCostPlan({
      userId,
      itemId,
      expectedPrice,
    });
  };

  const deleteItem = async (itemId) => {
    await deleteItemCostPlan({
      userId,
      itemId,
    });
  };

  const totalExpectedAmount = items.reduce(
    (total, item) => total + Number(item.expectedPrice || 0),
    0
  );

  return {
    items,
    suggestedExpenseItems,
    isLoading,
    errorMessage,
    totalExpectedAmount,
    addItem,
    updateItemPrice,
    deleteItem,
  };
};
