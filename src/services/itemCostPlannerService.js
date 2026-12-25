
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { firestoreDatabase } from "./firebaseConfiguration";

const buildItemCostCollection = (userId) =>
  collection(firestoreDatabase, "users", userId, "itemCostPlans");

// Normalize names so "Soap", "soap", and " SOAP " are treated as duplicates.
const normalizeItemName = (itemName) =>
  itemName.trim().toLowerCase().replace(/\s+/g, " ");

const buildItemDocumentId = (itemName) =>
  encodeURIComponent(normalizeItemName(itemName));

// Listen to saved planner items
export const subscribeToItemCostPlans = ({
  userId,
  onItemsChanged,
  onLoadingError,
}) => {
  return onSnapshot(
    buildItemCostCollection(userId),
    (snapshot) => {
      const items = snapshot.docs.map((document) => ({
        itemId: document.id,
        ...document.data(),
      }));

      items.sort((a, b) =>
        a.itemName.localeCompare(b.itemName)
      );

      onItemsChanged(items);
    },
    onLoadingError
  );
};

// Add an item only if it does not already exist
export const addItemCostPlan = async ({
  userId,
  itemName,
  expectedPrice,
  source,
  expenseDates = [],
}) => {
  const cleanedName = itemName.trim().replace(/\s+/g, " ");

  if (!cleanedName) {
    throw new Error("Please enter an item name.");
  }

  const price = Number(expectedPrice);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Please enter a valid expected price.");
  }

  const itemId = buildItemDocumentId(cleanedName);
  const itemReference = doc(
    buildItemCostCollection(userId),
    itemId
  );

  await runTransaction(firestoreDatabase, async (transaction) => {
    const existingItem = await transaction.get(itemReference);

    if (existingItem.exists()) {
      throw new Error("This item is already in your Item Cost Planner.");
    }

    transaction.set(itemReference, {
      itemName: cleanedName,
      expectedPrice: price,
      source,
      expenseDates,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
};

// Update only the expected price
export const updateItemCostPlan = async ({
  userId,
  itemId,
  expectedPrice,
}) => {
  const price = Number(expectedPrice);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Please enter a valid expected price.");
  }

  await updateDoc(
    doc(firestoreDatabase, "users", userId, "itemCostPlans", itemId),
    {
      expectedPrice: price,
      updatedAt: serverTimestamp(),
    }
  );
};

// Delete a planner item only
export const deleteItemCostPlan = async ({
  userId,
  itemId,
}) => {
  await deleteDoc(
    doc(firestoreDatabase, "users", userId, "itemCostPlans", itemId)
  );
};
