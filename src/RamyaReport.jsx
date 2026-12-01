
import { useState, useEffect } from "react";

const API_URL = "https://office-worklog-backend.onrender.com";

function RamyaReport({ onBack, employeeEmail, employeeName = "Ramya" }) {
  const [login, setLogin] = useState("10:00 AM");
  const [logout, setLogout] = useState("6:30 PM");

  const [todayTasks, setTodayTasks] = useState([
    { project: "LadyO", task: "", status: "Completed" },
  ]);

  const [tomorrowTasks, setTomorrowTasks] = useState([""]);

  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email: null,
  });

  const [gmailMessage, setGmailMessage] = useState("");
  const [sending, setSending] = useState(false);

  const updateTodayTask = (index, field, value) => {
    setTodayTasks((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const updateTomorrowTask = (index, value) => {
    setTomorrowTasks((current) =>
      current.map((task, i) => (i === index ? value : task))
    );
  };

  const report = `Working Hours (Login | Logout): ${login} | ${logout}

Today's Work

${todayTasks
  .filter((item) => item.task.trim())
  .map(
    (item, index) =>
      `${index + 1}. ${item.project} - ${item.task} (${item.status})`
  )
  .join("\n")}

Tomorrow's Tasks

${tomorrowTasks
  .filter((task) => task.trim())
  .map((task, index) => `${index + 1}. ${task}`)
  .join("\n")}`;

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report);
      alert("Report copied successfully");
    } catch {
      alert("Unable to copy. Please copy the preview manually.");
    }
  };

  const checkGmailStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/api/gmail/status`, {
        credentials: "include",
      });

      const data = await response.json();

      setGmailStatus(data);
    } catch {
      setGmailMessage("Unable to check Gmail connection.");
    }
  };

  useEffect(() => {
    checkGmailStatus();

    const params = new URLSearchParams(window.location.search);

    if (params.get("gmailAuthorized") === "1") {
      setGmailMessage("Gmail connected successfully.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const connectGmail = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const sendReport = async () => {
    if (!employeeEmail) {
      setGmailMessage("Employee email is missing.");
      return;
    }

    if (!gmailStatus.connected) {
      setGmailMessage("Please connect Gmail first.");
      return;
    }

    setSending(true);
    setGmailMessage("");

    try {
      const response = await fetch(`${API_URL}/api/send-report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          report,
          employeeName,
          employeeEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send report.");
      }

      setGmailMessage("Report sent successfully.");
    } catch (error) {
      setGmailMessage(error.message || "Unable to send report.");
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <div className="min-h-screen w-full bg-slate-100 text-slate-900">
      <header className="flex w-full items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-blue-700 text-xl font-bold text-white">
            W
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight">WorkLog</h2>
            <p className="text-xs text-slate-500">
              Daily Work Report Generator
            </p>
          </div>
        </div>

        <button
          onClick={onBack}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
        >
          Logout
        </button>
      </header>

      <main className="w-full px-5 py-8 md:px-8">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold tracking-widest text-blue-700">
            EMPLOYEE REPORT
          </p>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Daily Work Report
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {employeeName} · Full Stack Developer
          </p>
        </div>

        <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(350px,1fr)]">
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">
              <h2 className="mb-5 text-lg font-bold">Working Hours</h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Login</span>
                  <input
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className={labelClass}>Logout</span>
                  <input
                    value={logout}
                    onChange={(e) => setLogout(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Today's Work</h2>

                <button
                  onClick={() =>
                    setTodayTasks((current) => [
                      ...current,
                      {
                        project: "",
                        task: "",
                        status: "Completed",
                      },
                    ])
                  }
                  className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  Add task
                </button>
              </div>

              <div className="space-y-5">
                {todayTasks.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-slate-200 p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-800">
                        Task {index + 1}
                      </h3>

                      {todayTasks.length > 1 && (
                        <button
                          onClick={() =>
                            setTodayTasks((current) =>
                              current.filter((_, i) => i !== index)
                            )
                          }
                          className="text-sm text-slate-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="space-y-5">
                      <label className="block">
                        <span className={labelClass}>Project</span>
                        <input
                          placeholder="Enter project name"
                          value={item.project}
                          onChange={(e) =>
                            updateTodayTask(index, "project", e.target.value)
                          }
                          className={inputClass}
                        />
                      </label>

                      <label className="block">
                        <span className={labelClass}>Work description</span>
                        <textarea
                          rows={3}
                          placeholder="Describe the work you completed"
                          value={item.task}
                          onChange={(e) =>
                            updateTodayTask(index, "task", e.target.value)
                          }
                          className={`${inputClass} resize-y`}
                        />
                      </label>

                      <div className="flex flex-col items-center gap-3">
                        <span className="text-center text-sm font-medium text-slate-700">
                          Task status
                        </span>

                        <div className="flex flex-wrap justify-center gap-2">
                          {["Completed", "In Progress", "Pending"].map((status) => {
                            const isSelected = item.status === status;

                            const statusStyles = {
                              Completed: isSelected
                                ? "border-green-600 bg-green-600 text-white"
                                : "border-green-200 bg-white text-green-700 hover:bg-green-50",
                              "In Progress": isSelected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-blue-200 bg-white text-blue-700 hover:bg-blue-50",
                              Pending: isSelected
                                ? "border-amber-500 bg-amber-500 text-white"
                                : "border-amber-200 bg-white text-amber-700 hover:bg-amber-50",
                            };

                            return (
                              <button
                                key={status}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  updateTodayTask(index, "status", status)
                                }
                                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${statusStyles[status]}`}
                              >
                                {status}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Tomorrow's Tasks</h2>

                <button
                  onClick={() =>
                    setTomorrowTasks((current) => [...current, ""])
                  }
                  className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  Add task
                </button>
              </div>

              <div className="space-y-5">
                {tomorrowTasks.map((task, index) => (
                  <div key={index}>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor={`tomorrow-${index}`}
                        className="text-sm font-medium text-slate-700"
                      >
                        Task {index + 1}
                      </label>

                      {tomorrowTasks.length > 1 && (
                        <button
                          onClick={() =>
                            setTomorrowTasks((current) =>
                              current.filter((_, i) => i !== index)
                            )
                          }
                          className="text-sm text-slate-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <textarea
                      id={`tomorrow-${index}`}
                      rows={3}
                      placeholder="What do you plan to work on?"
                      value={task}
                      onChange={(e) =>
                        updateTomorrowTask(index, e.target.value)
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:sticky xl:top-6">
            <div className="border-b border-slate-200 px-5 py-4">
              <p className="text-xs font-bold tracking-widest text-blue-700">
                LIVE PREVIEW
              </p>

              <h2 className="mt-1 text-lg font-bold">Your email</h2>
            </div>

            <div className="max-h-[750px] overflow-auto bg-slate-100 p-4 sm:p-5">
              <div className="mx-auto max-w-[600px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <div className="bg-[#0B1B3A] px-6 py-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
                    WorkLog · Daily Report
                  </p>
                  <h3 className="mt-2 text-2xl font-bold">Daily Work Report</h3>
                  <p className="mt-2 text-sm text-slate-200">{employeeName}</p>
                </div>

                <div className="space-y-6 px-5 py-6 sm:px-7">
                  <p className="text-sm leading-6 text-slate-700">
                    Greetings ma'am/sir,
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Login</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{login || "—"}</p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Logout</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{logout || "—"}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                      Today's Work
                    </h4>
                    <div className="mt-3 space-y-3">
                      {todayTasks.filter((item) => item.task.trim()).length === 0 ? (
                        <p className="rounded-md bg-slate-50 p-4 text-sm italic text-slate-400">
                          No tasks added
                        </p>
                      ) : (
                        todayTasks.filter((item) => item.task.trim()).map((item, index) => (
                          <div key={index} className="rounded-md bg-slate-50 p-4">
                            <p className="text-sm font-bold text-slate-800">{item.project || "Project"}</p>
                            <p className="mt-2 text-sm leading-5 text-slate-700">{item.task}</p>
                            <p className="mt-2 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                              {item.status}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                      Tomorrow's Tasks
                    </h4>
                    <div className="mt-3 space-y-3">
                      {tomorrowTasks.filter((task) => task.trim()).length === 0 ? (
                        <p className="rounded-md bg-slate-50 p-4 text-sm italic text-slate-400">
                          No tasks added
                        </p>
                      ) : (
                        tomorrowTasks.filter((task) => task.trim()).map((task, index) => (
                          <div key={index} className="rounded-md bg-slate-50 p-4">
                            <p className="text-sm leading-5 text-slate-700">{task}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-700">
                    <p>Thanks and regards,</p>
                    <p className="mt-1 font-bold text-[#0B1B3A]">{employeeName}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
              <div className="text-sm text-slate-600">
                {gmailStatus.connected ? (
                  <p>
                    Gmail connected:{" "}
                    <span className="font-semibold text-green-700">
                      {gmailStatus.email}
                    </span>
                  </p>
                ) : (
                  <p>Gmail is not connected.</p>
                )}
              </div>

              <button
                onClick={connectGmail}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                {gmailStatus.connected ? "Reconnect Gmail" : "Connect Gmail"}
              </button>

              <button
                onClick={sendReport}
                disabled={
                  !employeeEmail || !gmailStatus.connected || sending
                }
                className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {sending ? "Sending..." : "Send Report"}
              </button>

              <button
                onClick={copyReport}
                className="w-full rounded-lg border border-blue-200 px-4 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Copy report
              </button>

              {gmailMessage && (
                <p className="text-sm text-slate-600">{gmailMessage}</p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default RamyaReport;
