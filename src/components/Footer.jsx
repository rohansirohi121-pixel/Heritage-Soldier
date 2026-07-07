import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <div className="footer__brand">⚜ Bharat Smaran</div>
          <p className="footer__tag">A verified archive of the people and conflicts that shaped India.</p>
        </div>
        <div className="footer__note">
          Built with Flask, MongoDB & React. Sources cross-checked against
          Ministry of Defence records and verified historical accounts.
        </div>
      </div>
    </footer>
  );
}
