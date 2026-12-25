
import { useState } from "react";
import { useItemCostPlanner } from "../hooks/useItemCostPlanner";
import "./ItemCostPlanner.css";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatExpenseDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function ItemCostPlannerPage({ userId }) {
  const {
    items,
    suggestedExpenseItems,
    isLoading,
    errorMessage,
    totalExpectedAmount,
    addItem,
    updateItemPrice,
    deleteItem,
  } = useItemCostPlanner(userId);

  const [itemName, setItemName] = useState("");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingPrice, setEditingPrice] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleAddItem = async (event) => {
    event.preventDefault();
    setActionError("");

    if (!itemName.trim()) {
      setActionError("Please enter an item name.");
      return;
    }

    if (
      expectedPrice.trim() === "" ||
      !Number.isFinite(Number(expectedPrice)) ||
      Number(expectedPrice) < 0
    ) {
      setActionError("Please enter a valid expected price.");
      return;
    }

    try {
      setIsSaving(true);

      await addItem(itemName, expectedPrice);

      setItemName("");
      setExpectedPrice("");
    } catch (error) {
      console.error(error);
      setActionError(error.message || "Could not add item.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePrice = async (itemId) => {
    setActionError("");

    if (
      editingPrice.trim() === "" ||
      !Number.isFinite(Number(editingPrice)) ||
      Number(editingPrice) < 0
    ) {
      setActionError("Please enter a valid expected price.");
      return;
    }

    try {
      await updateItemPrice(itemId, editingPrice);
      setEditingItemId(null);
      setEditingPrice("");
    } catch (error) {
      console.error(error);
      setActionError(error.message || "Could not update price.");
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Delete this item from your cost planner?")) {
      return;
    }

    try {
      setActionError("");
      await deleteItem(itemId);
    } catch (error) {
      console.error(error);
      setActionError("Could not delete item.");
    }
  };

  return (
    <div className="page-stack item-cost-planner">

      <div className="item-cost-planner__heading">
        <div>
          <h2>Item Cost Planner</h2>
          <p>Plan how much cash you should keep ready.</p>
        </div>
      </div>

      <section className="card item-cost-planner__total">
        <p>Total Expected Cash</p>
        <h1>{formatCurrency(totalExpectedAmount)}</h1>
        <span>{items.length} planned items</span>
      </section>

      <section className="card item-cost-planner__form-card">
        <h3>Add an Item</h3>

        <p className="item-cost-planner__hint">
          Select an existing expense item or enter a new item manually.
        </p>

        <form onSubmit={handleAddItem}>
          <div className="item-cost-planner__form">
            <div className="item-cost-planner__field">
              <label htmlFor="planner-item-name">Item name</label>

              <input
                id="planner-item-name"
                type="text"
                list="expense-item-suggestions"
                placeholder="Example: Soap"
                value={itemName}
                onChange={(event) => setItemName(event.target.value)}
                required
              />

              <datalist id="expense-item-suggestions">
                {suggestedExpenseItems.map((item) => (
                  <option
                    key={item.itemName}
                    value={item.itemName}
                    label={
                      item.expenseDates.length
                        ? `Recorded: ${item.expenseDates
                            .map(formatExpenseDate)
                            .join(", ")}`
                        : ""
                    }
                  />
                ))}
              </datalist>
            </div>

            <div className="item-cost-planner__field">
              <label htmlFor="planner-item-price">
                Expected price (₹)
              </label>

              <input
                id="planner-item-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter price"
                value={expectedPrice}
                onChange={(event) =>
                  setExpectedPrice(event.target.value)
                }
                required
              />
            </div>

            <button
              type="submit"
              className="button button--primary"
              disabled={isSaving}
            >
              {isSaving ? "Adding..." : "Add Item"}
            </button>
          </div>
        </form>

        {suggestedExpenseItems.length > 0 && (
          <p className="item-cost-planner__suggestion-count">
            {suggestedExpenseItems.length} existing expense item
            suggestions available.
          </p>
        )}
      </section>

      {(errorMessage || actionError) && (
        <p className="error-message">
          {actionError || errorMessage}
        </p>
      )}

      <section className="item-cost-planner__list-section">
        <h3>Your Planned Items</h3>

        {isLoading ? (
          <p className="loading-message">Loading items...</p>
        ) : items.length === 0 ? (
          <div className="card item-cost-planner__empty">
            No items added yet. Add your first item above.
          </div>
        ) : (
          <div className="item-cost-planner__list">
            {items.map((item) => (
              <article
                className="card item-cost-planner__item"
                key={item.itemId}
              >
                <div className="item-cost-planner__item-info">
                  <strong>{item.itemName}</strong>

                  <span className="item-cost-planner__source">
                    {item.source === "expense"
                      ? "From expense history"
                      : "Manually added"}
                  </span>

                  {item.expenseDates?.length > 0 && (
                    <span className="item-cost-planner__dates">
                      Recorded:{" "}
                      {item.expenseDates
                        .map(formatExpenseDate)
                        .join(", ")}
                    </span>
                  )}
                </div>

                <div className="item-cost-planner__item-actions">
                  {editingItemId === item.itemId ? (
                    <>
                      <input
                        className="item-cost-planner__edit-price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingPrice}
                        onChange={(event) =>
                          setEditingPrice(event.target.value)
                        }
                      />

                      <button
                        type="button"
                        className="button button--primary button--small"
                        onClick={() =>
                          handleUpdatePrice(item.itemId)
                        }
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="button button--secondary button--small"
                        onClick={() => setEditingItemId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <strong className="item-cost-planner__price">
                        {formatCurrency(Number(item.expectedPrice))}
                      </strong>

                      <button
                        type="button"
                        className="item-cost-planner__action-button"
                        onClick={() => {
                          setEditingItemId(item.itemId);
                          setEditingPrice(String(item.expectedPrice));
                          setActionError("");
                        }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="item-cost-planner__delete-button"
                        aria-label={`Delete ${item.itemName}`}
                        onClick={() => handleDeleteItem(item.itemId)}
                      >
                        ✕
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
