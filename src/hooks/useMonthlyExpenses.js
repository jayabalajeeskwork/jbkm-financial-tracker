
import { useEffect, useState } from "react";

import {
  addExpenseEntryToFirestore,
  deleteExpenseEntryFromFirestore,
  subscribeToExpenseEntriesForMonth,
  subscribeToAllExpenseEntriesForUser,
} from "../services/expenseFirestoreService";

export const useMonthlyExpenses = (userId, selectedMonthKey) => {

  const [expenseEntriesForSelectedMonth, setExpenseEntriesForSelectedMonth] =
    useState([]);

  const [isLoadingExpenses, setIsLoadingExpenses] = useState(true);

  const [expenseErrorMessage, setExpenseErrorMessage] = useState("");

  const [allExpenseEntries, setAllExpenseEntries] = useState([]);


  // Subscribe to selected month's expenses
  useEffect(() => {

    if (!userId) return;

    setIsLoadingExpenses(true);

    setExpenseErrorMessage("");

    const unsubscribe = subscribeToExpenseEntriesForMonth({
      userId,
      monthKey: selectedMonthKey,

      onExpenseEntriesChanged: (entries) => {
        setExpenseEntriesForSelectedMonth(entries);
        setIsLoadingExpenses(false);
      },

      onLoadingError: (error) => {
        console.error(error);
        setExpenseErrorMessage("Could not load expenses");
        setIsLoadingExpenses(false);
      },
    });

    return unsubscribe;

  }, [userId, selectedMonthKey]);


  // Subscribe to all months' expenses
  useEffect(() => {

    if (!userId) return;

    const unsubscribe = subscribeToAllExpenseEntriesForUser({
      userId,

      onExpenseEntriesChanged: setAllExpenseEntries,

      onLoadingError: (error) => {
        console.error(error);
        setExpenseErrorMessage("Could not load all expenses");
      },
    });

    return unsubscribe;

  }, [userId]);


  // Add expense
  const addExpenseEntry = async (newExpenseDetails) => {

    try {

      setExpenseErrorMessage("");

      await addExpenseEntryToFirestore({
        userId,
        ...newExpenseDetails,
      });

    } catch (error) {

      console.error(error);

      setExpenseErrorMessage("Could not save the expense. Try again.");

    }
  };


  // Delete expense
  const deleteExpenseEntry = async (expenseEntryId) => {

    try {

      setExpenseErrorMessage("");

      await deleteExpenseEntryFromFirestore({
        userId,
        expenseEntryId,
      });

    } catch (error) {

      console.error(error);

      setExpenseErrorMessage("Could not delete the expense. Try again.");

    }
  };


  return {
    expenseEntriesForSelectedMonth,
    isLoadingExpenses,
    allExpenseEntries,
    expenseErrorMessage,
    addExpenseEntry,
    deleteExpenseEntry,
  };

};
