import { NavLink } from "react-router-dom";
import { navigationItems } from "../data/navigationItems";
import "../styles/BottomNavigation.css";

export default function BottomNavigation({ userEmail }) {
  const normalizedEmail = userEmail?.trim().toLowerCase();

  const visibleNavigationItems = navigationItems.filter((item) => {
    // No email restriction: visible to everyone
    if (!item.visibleToEmails) {
      return true;
    }

    // Show only to listed email addresses
    return item.visibleToEmails.some(
      (email) => email.trim().toLowerCase() === normalizedEmail
    );
  });

  return (
    <nav className="bottom-navigation" aria-label="Main navigation">
      {visibleNavigationItems.map((navigationItem) => (
        <NavLink
          key={navigationItem.navigationItemId}
          to={navigationItem.routePath}
          end={navigationItem.routePath === "/"}
          className={({ isActive }) =>
            isActive
              ? "bottom-navigation__link bottom-navigation__link--active"
              : "bottom-navigation__link"
          }
        >
          <span className="bottom-navigation__icon">
            {navigationItem.iconSymbol}
          </span>

          <span className="bottom-navigation__label">
            {navigationItem.label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}