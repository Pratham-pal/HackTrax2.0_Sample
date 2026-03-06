import { useState, useEffect } from "react";

/* ─── Validation ─────────────────────────────────────────────── */
const validateEmail = (v: string) => /^[^\s@]+@srmist\.edu\.in$/.test(v.trim());
const validatePhone = (v: string) => /^\d{10}$/.test(v.trim());
const validateRegNo = (v: string) => /^RA\d{13}$/.test(v.trim());

/* ─── Types ──────────────────────────────────────────────────── */
interface MemberFields {
  name: string;
  email: string;
  phone: string;
  regNo: string;
}
interface FormState {
  teamName: string;
  members: MemberFields[];
}
interface TouchedState {
  teamName: boolean;
  members: { name: boolean; email: boolean; phone: boolean; regNo: boolean }[];
}

/* ─── Field Component ────────────────────────────────────────── */
interface FieldProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  placeholder: string;
  invalid: boolean;
  errorMsg: string;
  type?: string;
  prefix?: string;
}

function Field({
  label, required, value, onChange, onBlur,
  placeholder, invalid, errorMsg, type = "text", prefix,
}: FieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" as const, gap: 4 }}>
      {/* Field label */}
      <span style={{
        fontFamily: "Montserrat, sans-serif",
        fontWeight: 500,
        fontSize: 16,
        lineHeight: "28px",
        letterSpacing: "0.2px",
        color: invalid ? "#FF6B6B" : "#00DD73",
        height: 28,
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}>
        {label}
        {required && <span style={{ color: "#FF6B9D" }}>*</span>}
      </span>

      {/* Input box */}
      <div style={{
        height: 44,
        boxSizing: "border-box" as const,
        border: `2px solid ${invalid ? "#FF4D4D" : focused ? "#00DD73" : "#cccccc"}`,
        borderRadius: 8,
        background: "#ffffff",
        padding: "0 14px",
        display: "flex",
        alignItems: "center",
        transition: "border-color 0.2s",
      }}>
        {prefix && (
          <span style={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: 14,
            fontWeight: 600,
            color: "#333333",
            marginRight: 10,
            paddingRight: 10,
            borderRight: "1px solid #cccccc",
            whiteSpace: "nowrap" as const,
          }}>
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); onBlur(); }}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#111111",
            fontSize: 14,
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 400,
            padding: 0,
            caretColor: "#00DD73",
          }}
        />
      </div>

      {invalid && (
        <span style={{ fontSize: 11, color: "#FF6B6B", fontFamily: "Montserrat, sans-serif" }}>
          {errorMsg}
        </span>
      )}
    </div>
  );
}

/* ─── Constants ──────────────────────────────────────────────── */
const MEMBER_LABELS    = ["Member 1 (Lead)", "Member 2", "Member 3", "Member 4"];
const REQUIRED_MEMBERS = [true, true, false, false];
const emptyMember  = (): MemberFields => ({ name: "", email: "", phone: "", regNo: "" });
const emptyTouched = () => ({ name: false, email: false, phone: false, regNo: false });

/* ─── Main Component ─────────────────────────────────────────── */
export default function TeamDetailsForm() {

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Saira+Stencil+One&family=Montserrat:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);

  const [form, setForm] = useState<FormState>({
    teamName: "",
    members: [emptyMember(), emptyMember(), emptyMember(), emptyMember()],
  });

  const [touched, setTouched] = useState<TouchedState>({
    teamName: false,
    members: [emptyTouched(), emptyTouched(), emptyTouched(), emptyTouched()],
  });

  const [submitted, setSubmitted] = useState(false);

  const setTeamName = (v: string) => setForm((f) => ({ ...f, teamName: v }));

  const setMemberField = (idx: number, field: keyof MemberFields, v: string) =>
    setForm((f) => ({
      ...f,
      members: f.members.map((m, i) => i === idx ? { ...m, [field]: v } : m),
    }));

  const touchTeamName = () => setTouched((t) => ({ ...t, teamName: true }));

  const touchMember = (idx: number, field: keyof MemberFields) =>
    setTouched((t) => ({
      ...t,
      members: t.members.map((m, i) => i === idx ? { ...m, [field]: true } : m),
    }));

  const teamNameInvalid = touched.teamName && form.teamName.trim() === "";

  const memberInvalid = (idx: number) => {
    const m = form.members[idx];
    const t = touched.members[idx];
    const req = REQUIRED_MEMBERS[idx];
    const hasAny = !!(m.name || m.email || m.phone || m.regNo);
    const should = req || hasAny;
    return {
      name:  t.name  && should && m.name.trim() === "",
      email: t.email && should && !validateEmail(m.email),
      phone: t.phone && should && !validatePhone(m.phone),
      regNo: t.regNo && should && !validateRegNo(m.regNo),
    };
  };

  const isFormValid = () => {
    if (form.teamName.trim() === "") return false;
    for (let i = 0; i < 4; i++) {
      const m = form.members[i];
      if (!REQUIRED_MEMBERS[i] && !(m.name || m.email || m.phone || m.regNo)) continue;
      if (
        !m.name.trim() ||
        !validateEmail(m.email) ||
        !validatePhone(m.phone) ||
        !validateRegNo(m.regNo)
      ) return false;
    }
    return true;
  };

  const handleSubmit = () => {
    setTouched({
      teamName: true,
      members: form.members.map(() => ({ name: true, email: true, phone: true, regNo: true })),
    });
    if (isFormValid()) setSubmitted(true);
  };

  /* ── Success ── */
  if (submitted) {
    return (
      <div style={S.page}>
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "100vh", gap: 20,
        }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", background: "#00DD73",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 38, fontWeight: 900, color: "#000",
          }}>✓</div>
          <h2 style={{ fontSize: 26, fontWeight: 700, color: "#fff", margin: 0, fontFamily: "Montserrat, sans-serif" }}>
            Registration Submitted!
          </h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", margin: 0, fontFamily: "Montserrat, sans-serif" }}>
            Your team has been registered successfully.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            style={{
              marginTop: 8, background: "transparent",
              border: "1.5px solid rgba(255,255,255,0.3)", color: "#fff",
              padding: "10px 28px", borderRadius: 8, fontSize: 14,
              cursor: "pointer", fontFamily: "Montserrat, sans-serif",
            }}
          >
            Back to Form
          </button>
        </div>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* ── Heading ── */}
        <h1 style={S.heading}>Team Details</h1>

        {/* ── Team Name ── */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
          <div style={{ width: 357.6 }}>
            <Field
              label="Team Name" required
              value={form.teamName}
              onChange={setTeamName}
              onBlur={touchTeamName}
              placeholder="Name"
              invalid={teamNameInvalid}
              errorMsg="Team name is required"
            />
          </div>
        </div>

        {/* ── Members ── */}
        {MEMBER_LABELS.map((label, idx) => {
          const inv = memberInvalid(idx);
          const req = REQUIRED_MEMBERS[idx];

          return (
            <div key={idx} style={{ marginBottom: 24 }}>

              {/* Member label — 144×28, text #00DD73, Montserrat 500 16px */}
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                width: 144,
                height: 28,
                marginBottom: 12,
                gap: 2,
              }}>
                <span style={{
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: "28px",
                  letterSpacing: "0.2px",
                  color: "#00DD73",
                  whiteSpace: "nowrap" as const,
                }}>
                  {label}
                </span>
                {req && (
                  <span style={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 500,
                    fontSize: 16,
                    color: "#FF6B9D",
                    lineHeight: "28px",
                  }}>*</span>
                )}
              </div>

              {/* Row 1: Name + Email */}
              <div style={S.row}>
                <Field
                  label="Name" required={req}
                  value={form.members[idx].name}
                  onChange={(v) => setMemberField(idx, "name", v)}
                  onBlur={() => touchMember(idx, "name")}
                  placeholder="Name"
                  invalid={inv.name} errorMsg="Name is required"
                />
                <Field
                  label="E-mail Address (SRM ID)" required={req}
                  value={form.members[idx].email}
                  onChange={(v) => setMemberField(idx, "email", v)}
                  onBlur={() => touchMember(idx, "email")}
                  placeholder="example@srmist.edu.in"
                  invalid={inv.email} errorMsg="Must end in @srmist.edu.in"
                  type="email"
                />
              </div>

              {/* Row 2: Phone + Register */}
              <div style={{ ...S.row, marginTop: 12 }}>
                <Field
                  label="Phone Number" required={req}
                  value={form.members[idx].phone}
                  onChange={(v) => setMemberField(idx, "phone", v.replace(/\D/g, "").slice(0, 10))}
                  onBlur={() => touchMember(idx, "phone")}
                  placeholder="012 345 6789"
                  invalid={inv.phone} errorMsg="Must be exactly 10 digits"
                  type="tel" prefix="+91"
                />
                <Field
                  label="Register Number" required={req}
                  value={form.members[idx].regNo}
                  onChange={(v) => setMemberField(idx, "regNo", v.toUpperCase().slice(0, 15))}
                  onBlur={() => touchMember(idx, "regNo")}
                  placeholder="RAXXXXXXXXXXXXX"
                  invalid={inv.regNo} errorMsg="RA + exactly 13 digits"
                />
              </div>

            </div>
          );
        })}

        {/* ── Pay & Register ── */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
          <button
            onClick={handleSubmit}
            style={S.submitBtn}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(0,221,115,0.5)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 16px rgba(0,221,115,0.35)";
            }}
          >
            Pay &amp; Register
            <span style={{ fontSize: 18, marginLeft: 8, fontWeight: 900 }}>›</span>
          </button>
        </div>

      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "linear-gradient(160deg, #1e0040 0%, #2b0052 40%, #1a003a 70%, #0d001f 100%)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "48px 16px 72px",
    boxSizing: "border-box",
  },
  card: {
    width: 745.6,
    maxWidth: "100%",
    minHeight: 1350,
    padding: "40px 44px 56px",
    boxSizing: "border-box",
  },
  heading: {
    fontFamily: "'Saira Stencil One', sans-serif",
    fontWeight: 400,
    fontSize: 64,
    lineHeight: "36px",
    letterSpacing: "0.1px",
    color: "#FFFFFF",
    textAlign: "center",
    margin: 0,
    paddingBottom: 40,
  },
  row: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap" as const,
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    background: "#00DD73",
    color: "#ffffff",
    border: "none",
    borderRadius: 8,
    padding: "12px 36px",
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "Montserrat, sans-serif",
    letterSpacing: "0.04em",
    cursor: "pointer",
    boxShadow: "0 4px 16px rgba(0,221,115,0.35)",
    transition: "transform 0.15s, box-shadow 0.15s",
  },
};