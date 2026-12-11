import { useState, useEffect, useRef } from "react";

const API_URL = "https://office-worklog-backend.onrender.com";

const brandTemplates = {
  CDR: {
    today: [""],
    tomorrow: [""],
  },
  AHA: {
    today: ["Posting", "Plans", "Scheduling"],
    tomorrow: ["Scheduling"],
  },
  UMS: {
    today: ["Plans", "Posting", "Lyric video coordination"],
    tomorrow: ["Scheduling", "Playboy ideas", "Playboy Varun video checking"],
  },
  SSC: {
    today: ["Reel posting"],
    tomorrow: ["Posting reels"],
  },
  Ladyo: {
    today: ["Posting", "Community engagement", "Managing DMs and comments"],
    tomorrow: ["Managing DMs and comments", "Coordination"],
  },
};

const brandNames = Object.keys(brandTemplates);

const createTask = (title = "") => ({
  title,
  description: "",
  showDescription: true,
});

function createTaskState() {
  return Object.fromEntries(
    brandNames.map((brand) => [
      brand,
      {
        today: brandTemplates[brand].today.map((task) => createTask(task)),
        tomorrow: brandTemplates[brand].tomorrow.map((task) => createTask(task)),
      },
    ])
  );
}

function AparnaaReport({
  onBack,
  employeeEmail = "aparnaa.vattal@gmail.com",
  employeeName = "Aparnaa A P",
}) {
  const normalizedEmployeeEmail = String(
    employeeEmail || "aparnaa.vattal@gmail.com"
  ).trim().toLowerCase();
  const [selectedBrands, setSelectedBrands] = useState(["UMS"]);
  const [trelloEnabled, setTrelloEnabled] = useState(true);
  const [trelloText, setTrelloText] = useState("Managed the Trello board");
  const [expandedBrands, setExpandedBrands] = useState(["UMS"]);
  const [login, setLogin] = useState("10:00 AM");
  const [logout, setLogout] = useState("6:30 PM");
  const [brandTasks, setBrandTasks] = useState(createTaskState);
  const [showTomorrowSection, setShowTomorrowSection] = useState(true);
  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email: null,
  });
  const [gmailMessage, setGmailMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const gmailPopupRef = useRef(null);
  const gmailPollRef = useRef(null);

  const toggleBrand = (brand) => {
    const isSelected = selectedBrands.includes(brand);

    if (isSelected) {
      setSelectedBrands((current) => current.filter((item) => item !== brand));
      setExpandedBrands((current) => current.filter((item) => item !== brand));
    } else {
      setSelectedBrands((current) => [...current, brand]);
      setExpandedBrands([brand]);
    }

    setGmailMessage("");
  };

  const toggleBrandPanel = (brand) => {
    setExpandedBrands((current) =>
      current.includes(brand) ? [] : [brand]
    );
  };

  const updateTask = (brand, section, index, field, value) => {
    setBrandTasks((current) => ({
      ...current,
      [brand]: {
        ...current[brand],
        [section]: current[brand][section].map((task, i) =>
          i === index ? { ...task, [field]: value } : task
        ),
      },
    }));
  };

  const addTask = (brand, section) => {
    setBrandTasks((current) => ({
      ...current,
      [brand]: {
        ...current[brand],
        [section]: [...current[brand][section], createTask()],
      },
    }));
  };

  const askToRemove = (title, message, onConfirm) => {
    setConfirmAction({ title, message, onConfirm });
  };

  const removeTask = (brand, section, index) => {
    askToRemove(
      "Remove this task?",
      "This task and its description will be removed from the report. This cannot be undone.",
      () => {
        setBrandTasks((current) => ({
          ...current,
          [brand]: {
            ...current[brand],
            [section]: current[brand][section].filter((_, i) => i !== index),
          },
        }));
        setConfirmAction(null);
      }
    );
  };

  const removeDescription = (brand, section, index) => {
    askToRemove(
      "Remove this description?",
      "The description will be removed from this task. This cannot be undone.",
      () => {
        setBrandTasks((current) => ({
          ...current,
          [brand]: {
            ...current[brand],
            [section]: current[brand][section].map((task, i) =>
              i === index
                ? { ...task, description: "", showDescription: false }
                : task
            ),
          },
        }));
        setConfirmAction(null);
      }
    );
  };

  const removeTomorrowSection = () => {
    askToRemove(
      "Remove tomorrow's tasks?",
      "The entire tomorrow section, including all brands, tasks and descriptions, will be removed from this report. This cannot be undone.",
      () => {
        setShowTomorrowSection(false);
        setBrandTasks((current) =>
          Object.fromEntries(
            Object.entries(current).map(([brand, tasks]) => [
              brand,
              { ...tasks, tomorrow: [] },
            ])
          )
        );
        setConfirmAction(null);
      }
    );
  };

  const restoreTomorrowSection = () => {
    setShowTomorrowSection(true);
    setBrandTasks((current) =>
      Object.fromEntries(
        Object.entries(current).map(([brand, tasks]) => [
          brand,
          {
            ...tasks,
            tomorrow:
              tasks.tomorrow.length > 0
                ? tasks.tomorrow
                : [createTask()],
          },
        ])
      )
    );
  };

  const cleanTasks = (brand, section) =>
    brandTasks[brand][section].filter(
      (task) => task.title.trim() || task.description.trim()
    );

  const report = `Greetings ma'am/sir,

Login : ${login}
Logout : ${logout}

Works done today:

${selectedBrands
  .map((brand) => {
    const tasks = cleanTasks(brand, "today");
    return `With ${brand}:\n${tasks.length
      ? tasks
          .map(
            (task) =>
              `- ${task.title || "Task"}${task.description.trim() ? `\n  Description: ${task.description.trim()}` : ""}`
          )
          .join("\n")
      : "- No tasks added"}`;
  })
  .join("\n\n")}${
    trelloEnabled && trelloText.trim()
      ? `\n\nTrello:\n- ${trelloText.trim()}`
      : ""
  }${
    showTomorrowSection
      ? `\n\nWhat do I have to do tomorrow?\n\n${selectedBrands
          .map((brand) => {
            const tasks = cleanTasks(brand, "tomorrow");
            return `With ${brand}:\n${tasks.length
              ? tasks
                  .map(
                    (task) =>
                      `- ${task.title || "Task"}${task.description.trim() ? `\n  Description: ${task.description.trim()}` : ""}`
                  )
                  .join("\n")
              : "- No tasks added"}`;
          })
          .join("\n\n")}`
      : ""
  }

Thanks and regards,
${employeeName}`;

  const checkGmailStatus = async () => {
    if (!normalizedEmployeeEmail) {
      setGmailStatus({ connected: false, email: null });
      return null;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/gmail/status?email=${encodeURIComponent(normalizedEmployeeEmail)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to verify Gmail connection.");
      }

      const data = await response.json();
      const isConnected =
        data.connected === true &&
        String(data.email || "").trim().toLowerCase() === normalizedEmployeeEmail;

      const status = {
        connected: isConnected,
        email: isConnected ? normalizedEmployeeEmail : null,
      };

      setGmailStatus(status);
      return status;
    } catch (error) {
      setGmailMessage(error.message || "Unable to check Gmail connection.");
      return null;
    }
  };

  useEffect(() => {
    let active = true;

    const refreshStatus = async () => {
      if (active) {
        await checkGmailStatus();
      }
    };

    const handleWindowFocus = () => {
      refreshStatus();
    };

    const handleGmailMessage = (event) => {
      if (event.origin !== new URL(API_URL).origin) return;
      if (event.data?.type !== "WORKLOG_GMAIL_AUTH_RESULT") return;

      if (event.data.connected) {
        setGmailMessage("Gmail authorization completed. Verifying connection...");
        refreshStatus();
      } else {
        setGmailMessage("Gmail authorization failed. Please try again.");
      }
    };

    refreshStatus();
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("message", handleGmailMessage);

    return () => {
      active = false;
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("message", handleGmailMessage);

      if (gmailPollRef.current) {
        window.clearInterval(gmailPollRef.current);
        gmailPollRef.current = null;
      }

      if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
        gmailPopupRef.current.close();
      }

      gmailPopupRef.current = null;
    };
  }, [normalizedEmployeeEmail]);

  const connectGmail = () => {
    if (!normalizedEmployeeEmail) {
      setGmailMessage("Aparnaa's employee email is missing.");
      return;
    }

    if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
      gmailPopupRef.current.focus();
      return;
    }

    if (gmailPollRef.current) {
      window.clearInterval(gmailPollRef.current);
      gmailPollRef.current = null;
    }

    const popup = window.open(
      `${API_URL}/auth/google`,
      "gmailOAuth",
      "width=600,height=720,menubar=no,toolbar=no,location=yes,resizable=yes,scrollbars=yes"
    );

    if (!popup) {
      setGmailMessage("Allow pop-ups for this website, then click Connect Gmail again.");
      return;
    }

    gmailPopupRef.current = popup;
    setGmailMessage("Complete Google authorization in the pop-up window.");

    let attempts = 0;
    let checking = false;

    gmailPollRef.current = window.setInterval(async () => {
      if (checking) return;

      checking = true;
      attempts += 1;

      try {
        const data = await checkGmailStatus();

        if (data?.connected) {
          window.clearInterval(gmailPollRef.current);
          gmailPollRef.current = null;

          if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
            gmailPopupRef.current.close();
          }

          gmailPopupRef.current = null;
          setGmailMessage("Gmail connected successfully.");
          return;
        }

        if (gmailPopupRef.current?.closed) {
          window.clearInterval(gmailPollRef.current);
          gmailPollRef.current = null;
          gmailPopupRef.current = null;
          setGmailMessage(
            "Google authorization window closed. If Gmail is not connected, please try again."
          );
          return;
        }

        if (attempts >= 120) {
          window.clearInterval(gmailPollRef.current);
          gmailPollRef.current = null;
          setGmailMessage("Google authorization timed out. Please try again.");
        }
      } finally {
        checking = false;
      }
    }, 1500);
  };

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setGmailMessage("Report copied successfully.");
    } catch {
      setGmailMessage("Unable to copy report.");
    }
  };

  const sendReport = async () => {
    if (selectedBrands.length === 0) {
      setGmailMessage("Please select at least one brand.");
      return;
    }

    if (!normalizedEmployeeEmail) {
      setGmailMessage("Employee email is missing.");
      return;
    }

    if (!gmailStatus.connected) {
      setGmailMessage("Please connect Gmail first.");
      return;
    }

    if (gmailStatus.email?.toLowerCase() !== normalizedEmployeeEmail) {
      setGmailMessage("Connected Gmail does not match Aparnaa's employee email. Please reconnect.");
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
          employeeEmail: normalizedEmployeeEmail,
          selectedBrands,
          login,
          logout,
          brandTasks,
          showTomorrowSection,
          trelloEnabled,
          trelloText,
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

  const renderTaskSection = (brand, section, title, placeholder) => (
    <section className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <button
          type="button"
          onClick={() => addTask(brand, section)}
          className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
        >
          + Add task
        </button>
      </div>

      <div className="space-y-3">
        {brandTasks[brand][section].map((task, index) => (
          <div
            key={`${brand}-${section}-${index}`}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor={`${section}-${brand}-${index}`}
                className="text-sm font-semibold text-slate-700"
              >
                Task {index + 1}
              </label>
              <button
                type="button"
                title="Remove task"
                aria-label={`Remove task ${index + 1}`}
                onClick={() => removeTask(brand, section, index)}
                className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
              >
                Remove
              </button>
            </div>

            <input
              id={`${section}-${brand}-${index}`}
              value={task.title}
              onChange={(e) =>
                updateTask(brand, section, index, "title", e.target.value)
              }
              placeholder={placeholder}
              className={inputClass}
            />

            {task.showDescription ? (
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <label
                    htmlFor={`description-${section}-${brand}-${index}`}
                    className="text-xs font-medium text-slate-600"
                  >
                    Description
                  </label>
                  <button
                    type="button"
                    onClick={() => removeDescription(brand, section, index)}
                    className="rounded px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
                  >
                    Remove description
                  </button>
                </div>
                <textarea
                  id={`description-${section}-${brand}-${index}`}
                  value={task.description}
                  onChange={(e) =>
                    updateTask(brand, section, index, "description", e.target.value)
                  }
                  placeholder="Add a short description (optional)"
                  rows={2}
                  className={`${inputClass} resize-y`}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  updateTask(brand, section, index, "showDescription", true)
                }
                className="mt-2 text-xs font-medium text-blue-700 hover:underline"
              >
                + Add description
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen w-full bg-slate-100 text-slate-900">
      <header className="flex w-full items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-blue-900 text-xl font-bold text-white">
            W
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">WorkLog</h2>
            <p className="text-xs text-slate-500">Daily Work Report Generator</p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
        >
          Logout
        </button>
      </header>

      <main className="w-full px-4 py-6 md:px-8 md:py-8">
        <div className="mb-6">
          <p className="mb-2 text-xs font-bold tracking-widest text-blue-800">
            EMPLOYEE REPORT
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Daily Work Report
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {employeeName} · Content Producer
          </p>
        </div>

        <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(350px,1fr)]">
          <div className="min-w-0 space-y-5">
            <section className="sticky top-0 z-30 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">Brands</h2>
                  <p className="text-xs text-slate-500">
                    Add or remove brands here anytime
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {selectedBrands.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {brandNames.map((brand) => {
                  const isSelected = selectedBrands.includes(brand);

                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => toggleBrand(brand)}
                      aria-pressed={isSelected}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        isSelected
                          ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {brand}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTrelloEnabled((current) => !current)}
                  aria-pressed={trelloEnabled}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    trelloEnabled
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  {trelloEnabled ? "✓ " : "+ "}Trello
                </button>
              </div>
              {trelloEnabled && (
                <div className="mt-3">
                  <label htmlFor="trello-work" className="mb-1 block text-xs font-semibold text-slate-600">
                    Trello work
                  </label>
                  <textarea
                    id="trello-work"
                    value={trelloText}
                    onChange={(e) => setTrelloText(e.target.value)}
                    rows={2}
                    placeholder="Enter Trello work"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="mb-4 text-lg font-bold">Working Hours</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Login
                  </span>
                  <input
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label>
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Logout
                  </span>
                  <input
                    value={logout}
                    onChange={(e) => setLogout(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            {selectedBrands.length === 0 ? (
              <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="font-semibold text-slate-700">No brands selected</p>
                <p className="mt-1 text-sm text-slate-500">
                  Select a brand above to start adding tasks.
                </p>
              </section>
            ) : (
              <div className="space-y-3">
                {selectedBrands.map((brand) => {
                  const isExpanded = expandedBrands.includes(brand);
                  const todayCount = cleanTasks(brand, "today").length;
                  const tomorrowCount = showTomorrowSection
                    ? cleanTasks(brand, "tomorrow").length
                    : 0;

                  return (
                    <section
                      key={brand}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => toggleBrandPanel(brand)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <h2 className="text-lg font-bold text-[#0B1B3A]">
                            {brand}
                          </h2>
                          <p className="mt-1 text-xs text-slate-500">
                            {todayCount} today's tasks
                            {showTomorrowSection
                              ? ` · ${tomorrowCount} tomorrow's tasks`
                              : ""}
                          </p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          {isExpanded ? "−" : "+"}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="space-y-4 border-t border-slate-200 bg-slate-50/60 p-4 md:p-5">
                          {renderTaskSection(
                            brand,
                            "today",
                            "Today's Work",
                            "Enter today's work"
                          )}
                          {showTomorrowSection && (
                            <div className="space-y-2">
                              {renderTaskSection(
                                brand,
                                "tomorrow",
                                "Tomorrow's Tasks",
                                "Enter tomorrow's task"
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
              {showTomorrowSection ? (
                <>
                  <p className="text-sm text-slate-600">
                    No plans for tomorrow? You can hide that section.
                  </p>
                  <button
                    type="button"
                    onClick={removeTomorrowSection}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    Hide tomorrow's section
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm text-slate-600">
                    Tomorrow's section is hidden from this report.
                  </p>
                  <button
                    type="button"
                    onClick={restoreTomorrowSection}
                    className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
                  >
                    + Restore tomorrow's section
                  </button>
                </>
              )}
            </section>
          </div>

          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:sticky xl:top-6">
            <div className="border-b border-slate-200 bg-white px-5 py-4">
              <p className="text-xs font-bold tracking-widest text-blue-800">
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
                      <p className="mt-1 text-sm font-semibold text-slate-900">{login}</p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Logout</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{logout}</p>
                    </div>
                  </div>

                  {trelloEnabled && trelloText.trim() && (
                    <div className="rounded-md bg-slate-50 p-4">
                      <p className="text-sm font-bold text-slate-800">Trello</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-5 text-slate-700">{trelloText}</p>
                    </div>
                  )}

                  <div>
                    <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                      Works done today
                    </h4>
                    {selectedBrands.length === 0 ? (
                      <p className="mt-3 text-sm italic text-slate-400">
                        Select a brand to preview tasks.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {selectedBrands.map((brand) => {
                          const tasks = cleanTasks(brand, "today");

                          return (
                            <div key={brand} className="rounded-md bg-slate-50 p-4">
                              <p className="text-sm font-bold text-slate-800">With {brand}</p>
                              {tasks.length > 0 ? (
                                <ul className="mt-2 space-y-3">
                                  {tasks.map((task, index) => (
                                    <li key={index} className="text-sm leading-5 text-slate-700">
                                      <div className="flex gap-2">
                                        <span className="font-bold text-blue-800">•</span>
                                        <span className="font-medium">{task.title || "Task"}</span>
                                      </div>
                                      {task.description.trim() && (
                                        <p className="ml-4 mt-1 whitespace-pre-wrap text-slate-500">
                                          {task.description}
                                        </p>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 text-sm italic text-slate-400">No tasks added</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {showTomorrowSection && (
                    <div>
                      <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                        What do I have to do tomorrow?
                      </h4>
                      {selectedBrands.length === 0 ? (
                        <p className="mt-3 text-sm italic text-slate-400">
                          Select a brand to preview tasks.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-3">
                          {selectedBrands.map((brand) => {
                            const tasks = cleanTasks(brand, "tomorrow");

                            return (
                              <div key={brand} className="rounded-md bg-slate-50 p-4">
                                <p className="text-sm font-bold text-slate-800">With {brand}</p>
                                {tasks.length > 0 ? (
                                  <ul className="mt-2 space-y-3">
                                    {tasks.map((task, index) => (
                                      <li key={index} className="text-sm leading-5 text-slate-700">
                                        <div className="flex gap-2">
                                          <span className="font-bold text-blue-800">•</span>
                                          <span className="font-medium">{task.title || "Task"}</span>
                                        </div>
                                        {task.description.trim() && (
                                          <p className="ml-4 mt-1 whitespace-pre-wrap text-slate-500">
                                            {task.description}
                                          </p>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="mt-2 text-sm italic text-slate-400">No tasks added</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-700">
                    <p>Thanks and regards,</p>
                    <p className="mt-1 font-bold text-[#0B1B3A]">{employeeName}</p>
                  </div>
                </div>

                <div className="border-t border-slate-200 bg-[#0B1B3A] px-5 py-3 text-center text-xs text-slate-300">
                  WorkLog · Daily Work Report
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-5">
              <div className="text-sm text-slate-600">
                {gmailStatus.connected ? (
                  <p>
                    Gmail connected:{" "}
                    <span className="font-semibold text-green-700">{gmailStatus.email}</span>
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
                  selectedBrands.length === 0 ||
                  !employeeEmail ||
                  !gmailStatus.connected ||
                  sending
                }
                className="w-full rounded-lg bg-blue-900 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {sending ? "Sending..." : "Send Report"}
              </button>

              <button
                onClick={copyReport}
                className="w-full rounded-lg border border-blue-200 px-4 py-3 font-semibold text-blue-800 transition hover:bg-blue-50"
              >
                Copy report
              </button>

              {gmailMessage && <p className="text-sm text-slate-600">{gmailMessage}</p>}
            </div>
          </aside>
        </div>
      </main>

      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmAction(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-lg text-amber-700">
              !
            </div>
            <h2 id="confirm-title" className="text-lg font-bold text-slate-900">
              {confirmAction.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {confirmAction.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAction.onConfirm}
                className="rounded-lg bg-[#0B1B3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Yes, remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AparnaaReport;
