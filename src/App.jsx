
import { useEffect, useState } from "react";
import "./App.css";
import Login from "./Login";
import RamyaReport from "./RamyaReport";
import AparnaaReport from "./AparnaaReport";

const employees = [
  {
    id: 1,
    name: "Aparnaa A P",
    role: "Content Producer",
    email: "aparnaa.vattal@gmail.com",
    template: "Project-based",
  },
  {
    id: 2,
    name: "Ramya S",
    role: "Full Stack Developer",
    email: "ramya.vattal@gmail.com",
    template: "Numbered tasks",
  },
  {
    id: 3,
    name: "Swetha",
    role: "Graphic Designer",
    email: "SWETHA_EMAIL@gmail.com",
    template: "Custom template",
  },
  {
    id: 4,
    name: "Manoj",
    role: "Graphic Designer",
    email: "MANOJ_EMAIL@gmail.com",
    template: "Custom template",
  },
];

const AUTH_STORAGE_KEY = "worklog_employee";

function getSavedEmployee() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    return (
      employees.find(
        (employee) =>
          employee.id === parsed.id &&
          employee.email.toLowerCase() === parsed.email?.toLowerCase()
      ) || null
    );
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function App() {
  const [currentEmployee, setCurrentEmployee] = useState(getSavedEmployee);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    if (currentEmployee) {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          id: currentEmployee.id,
          email: currentEmployee.email,
        })
      );
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [currentEmployee]);

  const handleLogin = (response) => {
    try {
      const credential = response.credential;

      if (!credential) {
        setLoginError("Google login failed. Please try again.");
        return;
      }

      const payload = JSON.parse(
        atob(
          credential
            .split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/")
        )
      );

      if (!payload.email_verified) {
        setLoginError("Please verify your Google email address.");
        return;
      }

      const email = payload.email.toLowerCase();
      const employee = employees.find(
        (item) => item.email.toLowerCase() === email
      );

      if (!employee) {
        setLoginError(
          "Your Google account is not authorized to access WorkLog."
        );
        return;
      }

      setLoginError("");
      setCurrentEmployee(employee);
    } catch {
      setLoginError("Unable to verify your Google account.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentEmployee(null);
    setLoginError("");
  };

  if (!currentEmployee) {
    return (
      <div>
        <Login onLogin={handleLogin} />
        {loginError && (
          <div className="fixed bottom-6 left-1/2 w-[90%] max-w-md -translate-x-1/2 rounded-xl border border-red-200 bg-white px-5 py-4 text-center text-sm text-red-600 shadow-lg">
            {loginError}
          </div>
        )}
      </div>
    );
  }

  if (currentEmployee.name === "Ramya S") {
    return (
      <RamyaReport
        onBack={handleLogout}
        employeeEmail={currentEmployee.email}
        employeeName={currentEmployee.name}
      />
    );
  }

  if (currentEmployee.name === "Aparnaa A P") {
    return (
      <AparnaaReport
        onBack={handleLogout}
        employeeEmail={currentEmployee.email}
        employeeName={currentEmployee.name}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">WorkLog</h1>
            <p className="mt-1 text-sm text-slate-500">Daily Work Report</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Sign out
          </button>
        </div>
        <div className="mt-8">
          <p className="text-sm font-medium text-blue-600">EMPLOYEE WORKSPACE</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {currentEmployee.name}
          </h2>
          <p className="mt-2 text-slate-600">{currentEmployee.role}</p>
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Your Report Template
            </h3>
            <p className="mt-2 text-slate-600">{currentEmployee.template}</p>
            <p className="mt-4 text-sm text-slate-500">
              Your personal report template will be added here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
