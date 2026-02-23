import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMobileMenu = () => {
    setIsOpen(false);
  };

  const toggleSubmenu = (e) => {
    e.preventDefault();
    setSubmenuOpen(!submenuOpen);
  };

  return (
    <>
      {/* Overlay dla mobile menu */}
      {isOpen && <div className="menu-overlay active" onClick={closeMobileMenu}></div>}

      {/* Przycisk menu mobile */}
      <button className={`menu-toggle ${isOpen ? 'active' : ''}`} onClick={toggleMobileMenu}>
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Menu boczne */}
      <nav className={`sidebar ${isOpen ? 'active' : ''}`}>
        <div className="logo">
          <h2>FX5U</h2>
        </div>
        <ul className="menu">
          <li className="menu-item">
            <NavLink to="/" end onClick={closeMobileMenu}>
              Dashboard
            </NavLink>
          </li>
          <li className="menu-item">
            <a href="#monitorowanie" onClick={toggleSubmenu}>
              Monitorowanie
            </a>
            <ul className={`submenu ${submenuOpen ? 'open' : ''}`}>
              <li><a href="#temperatures">Temperatury</a></li>
              <li><a href="#pressures">Ciśnienia</a></li>
              <li><a href="#flows">Przepływy</a></li>
            </ul>
          </li>
          <li className="menu-item">
            <NavLink to="/visualization" onClick={closeMobileMenu}>
              Wizualizacja
            </NavLink>
          </li>
          <li className="menu-item">
            <NavLink to="/devices" onClick={closeMobileMenu}>
              Urządzenia
            </NavLink>
          </li>
          <li className="menu-item">
            <NavLink to="/alarms" onClick={closeMobileMenu}>
              Alarmy
            </NavLink>
          </li>
          <li className="menu-item">
            <a href="#settings">Ustawienia</a>
          </li>
        </ul>
      </nav>
    </>
  );
}

export default Sidebar;
