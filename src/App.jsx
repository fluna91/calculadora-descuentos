import { useState, useEffect, useRef } from "react";

const formatCurrency = (n) => {
  if (!n || !isFinite(n)) return "$0";
  return "$" + Math.round(n).toLocaleString("es-AR");
};

const formatDecimal = (n) => {
  if (!n || !isFinite(n)) return "$0,00";
  return "$" + n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

function AnimatedNumber({ value, prefix = "$" }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef(null);

  useEffect(() => {
    const start = display;
    const end = value;
    if (start === end) return;
    const duration = 400;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) ref.current = requestAnimationFrame(animate);
    };

    ref.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(ref.current);
  }, [value]);

  return <>{prefix}{display.toLocaleString("es-AR")}</>;
}

export default function DiscountCalculator() {
  const [percentage, setPercentage] = useState("");
  const [cap, setCap] = useState("");
  const [hasMinPurchase, setHasMinPurchase] = useState(false);
  const [minPurchase, setMinPurchase] = useState("");
  const [showResult, setShowResult] = useState(false);

  const pct = parseFloat(percentage) || 0;
  const capVal = parseFloat(cap) || 0;
  const minVal = hasMinPurchase ? (parseFloat(minPurchase) || 0) : 0;
  const optimalSpend = pct > 0 ? capVal / (pct / 100) : 0;
  const maxSpend = Math.max(optimalSpend, minVal);
  const actualDiscount = Math.min(capVal, (pct / 100) * maxSpend);
  const minExceedsOptimal = minVal > optimalSpend && optimalSpend > 0;

  useEffect(() => {
    if (pct > 0 && capVal > 0) {
      const t = setTimeout(() => setShowResult(true), 150);
      return () => clearTimeout(t);
    } else {
      setShowResult(false);
    }
  }, [pct, capVal]);

  const presets = [
    { label: "10%", pct: 10 },
    { label: "15%", pct: 15 },
    { label: "20%", pct: 20 },
    { label: "25%", pct: 25 },
    { label: "30%", pct: 30 },
    { label: "50%", pct: 50 },
  ];

  const capPresets = [1000, 2000, 3000, 5000, 10000, 15000, 20000, 50000];

  // Tabla de ejemplo con distintos montos
  const baseAmounts = optimalSpend > 0
    ? [
        Math.round(optimalSpend * 0.5),
        Math.round(optimalSpend * 0.75),
        Math.round(optimalSpend),
        Math.round(optimalSpend * 1.25),
        Math.round(optimalSpend * 1.5),
      ]
    : [];

  // Add minVal to table if active and not already close to an existing row
  const tableAmounts = minExceedsOptimal && minVal > 0
    ? [...new Set([...baseAmounts, Math.round(minVal)])].sort((a, b) => a - b)
    : baseAmounts;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0a0f1a 0%, #0d1526 40%, #111d2e 100%)",
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      color: "#e8ecf1",
      padding: "0",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Space+Mono:wght@400;700&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .calc-container {
          max-width: 520px;
          margin: 0 auto;
          padding: 32px 20px 48px;
        }

        .header {
          text-align: center;
          margin-bottom: 36px;
        }

        .header-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, #00d68f 0%, #00b377 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
          font-size: 26px;
          box-shadow: 0 8px 32px rgba(0, 214, 143, 0.25);
        }

        .header h1 {
          font-family: 'DM Sans', sans-serif;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -0.5px;
          color: #fff;
          margin-bottom: 6px;
        }

        .header p {
          font-size: 14px;
          color: #6b7a8d;
          font-weight: 400;
        }

        .card {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 20px;
          padding: 28px 24px;
          margin-bottom: 16px;
          backdrop-filter: blur(12px);
        }

        .input-group {
          margin-bottom: 24px;
        }

        .input-group:last-child {
          margin-bottom: 0;
        }

        .input-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1.2px;
          color: #5a6b7e;
          margin-bottom: 10px;
          display: block;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-prefix {
          position: absolute;
          left: 16px;
          font-family: 'Space Mono', monospace;
          font-size: 20px;
          font-weight: 700;
          color: #00d68f;
          pointer-events: none;
          z-index: 2;
        }

        .input-field {
          width: 100%;
          background: rgba(0, 0, 0, 0.3);
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          padding: 16px 16px 16px 44px;
          font-family: 'Space Mono', monospace;
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          outline: none;
          transition: all 0.25s ease;
        }

        .input-field:focus {
          border-color: #00d68f;
          box-shadow: 0 0 0 3px rgba(0, 214, 143, 0.12), 0 4px 16px rgba(0, 0, 0, 0.2);
        }

        .input-field::placeholder {
          color: #2a3a4d;
          font-weight: 400;
        }

        .presets {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .preset-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          padding: 7px 14px;
          font-family: 'Space Mono', monospace;
          font-size: 13px;
          font-weight: 700;
          color: #7a8fa3;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .preset-btn:hover {
          background: rgba(0, 214, 143, 0.1);
          border-color: rgba(0, 214, 143, 0.3);
          color: #00d68f;
        }

        .preset-btn.active {
          background: rgba(0, 214, 143, 0.15);
          border-color: #00d68f;
          color: #00d68f;
        }

        .result-card {
          background: linear-gradient(135deg, rgba(0, 214, 143, 0.08) 0%, rgba(0, 179, 119, 0.04) 100%);
          border: 1px solid rgba(0, 214, 143, 0.2);
          border-radius: 20px;
          padding: 32px 24px;
          margin-bottom: 16px;
          text-align: center;
          opacity: 0;
          transform: translateY(12px) scale(0.98);
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .result-card.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .result-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #00d68f;
          margin-bottom: 8px;
        }

        .result-value {
          font-family: 'Space Mono', monospace;
          font-size: 44px;
          font-weight: 700;
          color: #fff;
          line-height: 1.1;
          margin-bottom: 12px;
          text-shadow: 0 0 40px rgba(0, 214, 143, 0.2);
        }

        .result-detail {
          font-size: 14px;
          color: #6b7a8d;
          line-height: 1.5;
        }

        .result-detail strong {
          color: #00d68f;
          font-weight: 600;
        }

        .savings-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(0, 214, 143, 0.12);
          border: 1px solid rgba(0, 214, 143, 0.25);
          border-radius: 100px;
          padding: 8px 18px;
          margin-top: 16px;
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          font-weight: 700;
          color: #00d68f;
        }

        .table-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 20px;
          padding: 24px;
          opacity: 0;
          transform: translateY(12px);
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.15s;
        }

        .table-card.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .table-title {
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #5a6b7e;
          margin-bottom: 16px;
        }

        .sim-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 4px;
        }

        .sim-table th {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #3d4f63;
          text-align: left;
          padding: 8px 12px;
        }

        .sim-table th:last-child {
          text-align: right;
        }

        .sim-table td {
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          font-weight: 400;
          color: #8a9bb0;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.02);
        }

        .sim-table td:first-child {
          border-radius: 10px 0 0 10px;
        }

        .sim-table td:last-child {
          border-radius: 0 10px 10px 0;
          text-align: right;
          color: #00d68f;
          font-weight: 700;
        }

        .sim-table tr.optimal td {
          background: rgba(0, 214, 143, 0.08);
          color: #fff;
        }

        .sim-table tr.optimal td:last-child {
          color: #00d68f;
        }

        .optimal-tag {
          display: inline-block;
          background: #00d68f;
          color: #0a0f1a;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          padding: 2px 7px;
          border-radius: 4px;
          margin-left: 8px;
          vertical-align: middle;
        }

        .formula-note {
          text-align: center;
          margin-top: 20px;
          padding: 14px;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 12px;
          font-size: 13px;
          color: #3d4f63;
          font-family: 'Space Mono', monospace;
        }

        .formula-note span {
          color: #5a6b7e;
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          user-select: none;
          padding: 4px 0;
        }

        .checkbox {
          width: 22px;
          height: 22px;
          border-radius: 7px;
          border: 2px solid rgba(255, 255, 255, 0.15);
          background: rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
          font-size: 13px;
          color: #0a0f1a;
          font-weight: 700;
        }

        .checkbox.checked {
          background: #00d68f;
          border-color: #00d68f;
          box-shadow: 0 0 12px rgba(0, 214, 143, 0.3);
        }

        .checkbox-label {
          font-size: 14px;
          font-weight: 500;
          color: #8a9bb0;
          transition: color 0.2s ease;
        }

        .checkbox-row:hover .checkbox-label {
          color: #c0ccda;
        }

        .checkbox-row:hover .checkbox:not(.checked) {
          border-color: rgba(255, 255, 255, 0.25);
        }

        .min-warning {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 183, 77, 0.1);
          border: 1px solid rgba(255, 183, 77, 0.2);
          border-radius: 10px;
          padding: 10px 14px;
          margin-top: 12px;
          font-size: 13px;
          color: #ffb74d;
        }
      `}</style>

      <div className="calc-container">
        <div className="header">
          <div className="header-icon">💸</div>
          <h1>Calculadora de Descuentos</h1>
          <p>Calculá cuánto gastar para maximizar tu reintegro</p>
        </div>

        <div className="card">
          <div className="input-group">
            <label className="input-label">Porcentaje de descuento</label>
            <div className="input-wrapper">
              <span className="input-prefix">%</span>
              <input
                type="number"
                className="input-field"
                placeholder="0"
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                min="0"
                max="100"
                step="1"
              />
            </div>
            <div className="presets">
              {presets.map((p) => (
                <button
                  key={p.pct}
                  className={`preset-btn ${parseFloat(percentage) === p.pct ? "active" : ""}`}
                  onClick={() => setPercentage(String(p.pct))}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tope de reintegro</label>
            <div className="input-wrapper">
              <span className="input-prefix">$</span>
              <input
                type="number"
                className="input-field"
                placeholder="0"
                value={cap}
                onChange={(e) => setCap(e.target.value)}
                min="0"
                step="100"
              />
            </div>
            <div className="presets">
              {capPresets.map((c) => (
                <button
                  key={c}
                  className={`preset-btn ${parseFloat(cap) === c ? "active" : ""}`}
                  onClick={() => setCap(String(c))}
                >
                  ${c.toLocaleString("es-AR")}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="checkbox-row" onClick={() => setHasMinPurchase(!hasMinPurchase)}>
              <div className={`checkbox ${hasMinPurchase ? "checked" : ""}`}>
                {hasMinPurchase && <span>✓</span>}
              </div>
              <span className="checkbox-label">Compra mínima requerida</span>
            </label>

            {hasMinPurchase && (
              <div style={{ marginTop: 12 }}>
                <div className="input-wrapper">
                  <span className="input-prefix">$</span>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="0"
                    value={minPurchase}
                    onChange={(e) => setMinPurchase(e.target.value)}
                    min="0"
                    step="100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={`result-card ${showResult ? "visible" : ""}`}>
          <div className="result-label">{minExceedsOptimal ? "Compra mínima requerida" : "Gastá exactamente"}</div>
          <div className="result-value">
            {maxSpend > 0 ? <AnimatedNumber value={Math.round(maxSpend)} /> : "$0"}
          </div>
          <div className="result-detail">
            {minExceedsOptimal ? (
              <>
                La compra mínima de <strong>{formatCurrency(minVal)}</strong> supera el gasto óptimo
                de <strong>{formatCurrency(optimalSpend)}</strong>. Gastá al menos{" "}
                <strong>{formatCurrency(minVal)}</strong> para que aplique el descuento del{" "}
                <strong>{pct}%</strong>.
              </>
            ) : (
              <>
                Con un descuento del <strong>{pct}%</strong> y tope de{" "}
                <strong>{formatCurrency(capVal)}</strong>, gastando{" "}
                <strong>{formatCurrency(maxSpend)}</strong> obtenés el máximo reintegro.
              </>
            )}
          </div>
          <div className="savings-badge">
            ✓ Ahorrás {formatCurrency(actualDiscount)}
          </div>
          {minExceedsOptimal && (
            <div className="min-warning" style={{ marginTop: 14, justifyContent: "center" }}>
              ⚠ El tope se alcanza antes de la compra mínima
            </div>
          )}
        </div>

        {showResult && tableAmounts.length > 0 && (
          <div className={`table-card ${showResult ? "visible" : ""}`}>
            <div className="table-title">Simulación por monto</div>
            <table className="sim-table">
              <thead>
                <tr>
                  <th>Gastás</th>
                  <th>Dto. bruto</th>
                  <th style={{ textAlign: "right" }}>Reintegro</th>
                </tr>
              </thead>
              <tbody>
                {tableAmounts.map((amount) => {
                  const gross = amount * (pct / 100);
                  const actual = Math.min(gross, capVal);
                  const isOptimal = amount === Math.round(optimalSpend);
                  const isMin = minExceedsOptimal && amount === Math.round(minVal);
                  return (
                    <tr key={amount} className={isOptimal || isMin ? "optimal" : ""}>
                      <td>
                        {formatCurrency(amount)}
                        {isOptimal && <span className="optimal-tag">Óptimo</span>}
                        {isMin && <span className="optimal-tag" style={{ background: "#ffb74d" }}>Mínimo</span>}
                      </td>
                      <td>{formatCurrency(gross)}</td>
                      <td>{formatCurrency(actual)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="formula-note">
          <span>Gasto óptimo = Tope ÷ (% ÷ 100)</span>
        </div>
      </div>
    </div>
  );
}
