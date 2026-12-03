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

function createTaskState() {
  return Object.fromEntries(
    brandNames.map((brand) => [
      brand,
      {
        today: [...brandTemplates[brand].today],
        tomorrow: [...brandTemplates[brand].tomorrow],
      },
    ])
  );
}

function AparnaaReport({
  onBack,
  employeeEmail,
  employeeName = "Aparnaa A P",
}) {
  const [selectedBrands, setSelectedBrands] = useState(["UMS"]);
  const [login, setLogin] = useState("AM");
  const [logout, setLogout] = useState("PM");
  const [brandTasks, setBrandTasks] = useState(createTaskState);
  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email: null,
  });
  const [gmailMessage, setGmailMessage] = useState("");
  const [sending, setSending] = useState(false);
  const gmailPopupRef = useRef(null);
  const gmailPollRef = useRef(null);

  const toggleBrand = (brand) => {
    setSelectedBrands((current) =>
      current.includes(brand)
        ? current.filter((item) => item !== brand)
        : [...current, brand]
    );
    setGmailMessage("");
  };

  const updateTask = (brand, section, index, value) => {
    setBrandTasks((current) => ({
      ...current,
      [brand]: {
        ...current[brand],
        [section]: current[brand][section].map((task, i) =>
          i === index ? value : task
        ),
      },
    }));
  };

  const addTask = (brand, section) => {
    setBrandTasks((current) => ({
      ...current,
      [brand]: {
        ...current[brand],
        [section]: [...current[brand][section], ""],
      },
    }));
  };

  const removeTask = (brand, section, index) => {
    setBrandTasks((current) => ({
      ...current,
      [brand]: {
        ...current[brand],
        [section]: current[brand][section].filter((_, i) => i !== index),
      },
    }));
  };

  const cleanTasks = (brand, section) =>
    brandTasks[brand][section].filter((task) => task.trim());

  const report = `Greetings ma'am/sir,

Login : ${login}
Logout : ${logout}

Works done today:

${selectedBrands
  .map(
    (brand) =>
      `With ${brand}:\n${cleanTasks(brand, "today")
        .map((task) => `- ${task}`)
        .join("\n")}`
  )
  .join("\n\n")}

What do I have to do tomorrow?

${selectedBrands
  .map(
    (brand) =>
      `With ${brand}:\n${cleanTasks(brand, "tomorrow")
        .map((task) => `- ${task}`)
        .join("\n")}`
  )
  .join("\n\n")}

Thanks and regards,
${employeeName}`;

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
      checkGmailStatus();
      window.history.replaceState({}, "", window.location.pathname);
    }

    return () => {
      if (gmailPollRef.current) {
        window.clearInterval(gmailPollRef.current);
      }
      if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
        gmailPopupRef.current.close();
      }
    };
  }, []);

  const connectGmail = () => {
    if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
      gmailPopupRef.current.focus();
      return;
    }

    const popup = window.open(
      "about:blank",
      "gmailOAuth",
      "width=600,height=700,left=200,top=100,resizable=yes,scrollbars=yes"
    );

    if (!popup) {
      setGmailMessage("The sign-in popup was blocked. Allow popups for this website and try again.");
      return;
    }

    gmailPopupRef.current = popup;
    popup.location.href = `${API_URL}/auth/google`;
    setGmailMessage("Complete Google authorization in the popup window.");

    if (gmailPollRef.current) {
      window.clearInterval(gmailPollRef.current);
    }

    let attempts = 0;
    gmailPollRef.current = window.setInterval(async () => {
      attempts += 1;

      try {
        const response = await fetch(`${API_URL}/api/gmail/status`, {
          credentials: "include",
        });
        const data = await response.json();

        if (data.connected) {
          setGmailStatus(data);
          setGmailMessage("Gmail connected successfully.");
          if (gmailPopupRef.current && !gmailPopupRef.current.closed) {
            gmailPopupRef.current.close();
          }
          window.clearInterval(gmailPollRef.current);
          gmailPollRef.current = null;
          return;
        }
      } catch {
        setGmailMessage("Waiting for Google authorization to complete...");
      }

      if (!gmailPopupRef.current || gmailPopupRef.current.closed || attempts >= 120) {
        window.clearInterval(gmailPollRef.current);
        gmailPollRef.current = null;
        if (attempts < 120) {
          await checkGmailStatus();
        }
        if (!gmailStatus.connected) {
          setGmailMessage("Google authorization window closed. If Gmail is not connected, try again.");
        }
      }
    }, 2500);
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

    if (!employeeEmail) {
      setGmailMessage("Employee email is missing.");
      return;
    }

    if (!gmailStatus.connected) {
      setGmailMessage("Please connect Gmail first.");
      return;
    }

    if (gmailStatus.email?.toLowerCase() !== employeeEmail.toLowerCase()) {
      setGmailMessage(
        "Connected Gmail does not match Aparnaa's employee email. Please reconnect."
      );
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
          selectedBrands,
          login,
          logout,
          brandTasks,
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

  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  const renderTaskSection = (brand, section, title, placeholder) => (
    <section
      key={`${brand}-${section}`}
      className="rounded-xl border border-slate-200 bg-white p-5 md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          {title} · {brand}
        </h2>
        <button
          onClick={() => addTask(brand, section)}
          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          Add task
        </button>
      </div>

      <div className="space-y-4">
        {brandTasks[brand][section].map((task, index) => (
          <div key={index}>
            <label
              htmlFor={`${section}-${brand}-${index}`}
              className={labelClass}
            >
              Task {index + 1}
            </label>
            <div className="flex gap-2">
              <input
                id={`${section}-${brand}-${index}`}
                value={task}
                onChange={(e) =>
                  updateTask(brand, section, index, e.target.value)
                }
                placeholder={placeholder}
                className={inputClass}
              />
              {(section === "tomorrow" || brandTasks[brand][section].length > 1) && (
                <button
                  onClick={() => removeTask(brand, section, index)}
                  className="rounded-lg px-3 text-sm text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              )}
            </div>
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
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">
              <h2 className="mb-5 text-center text-lg font-bold">
                Select Brands
              </h2>
              <div className="flex flex-wrap justify-center gap-3">
                {brandNames.map((brand) => {
                  const isSelected = selectedBrands.includes(brand);

                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => toggleBrand(brand)}
                      aria-pressed={isSelected}
                      className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                        isSelected
                          ? "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-sm"
                          : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-center text-xs text-slate-500">
                Select one or more brands. Task fields will appear for each selected brand.
              </p>
            </section>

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

            {selectedBrands.length === 0 ? (
              <section className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                Select at least one brand to add report tasks.
              </section>
            ) : (
              selectedBrands.flatMap((brand) => [
                renderTaskSection(
                  brand,
                  "today",
                  "Today's Work",
                  "Enter today's work"
                ),
                renderTaskSection(
                  brand,
                  "tomorrow",
                  "Tomorrow's Tasks",
                  "Enter tomorrow's task"
                ),
              ])
            )}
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
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {login}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Logout</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {logout}
                      </p>
                    </div>
                  </div>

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
                              <p className="text-sm font-bold text-slate-800">
                                With {brand}
                              </p>
                              {tasks.length > 0 ? (
                                <ul className="mt-2 space-y-2">
                                  {tasks.map((task, index) => (
                                    <li
                                      key={index}
                                      className="flex gap-2 text-sm leading-5 text-slate-700"
                                    >
                                      <span className="font-bold text-blue-800">•</span>
                                      <span>{task}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 text-sm italic text-slate-400">
                                  No tasks added
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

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
                              <p className="text-sm font-bold text-slate-800">
                                With {brand}
                              </p>
                              {tasks.length > 0 ? (
                                <ul className="mt-2 space-y-2">
                                  {tasks.map((task, index) => (
                                    <li
                                      key={index}
                                      className="flex gap-2 text-sm leading-5 text-slate-700"
                                    >
                                      <span className="font-bold text-blue-800">•</span>
                                      <span>{task}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-2 text-sm italic text-slate-400">
                                  No tasks added
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-700">
                    <p>Thanks and regards,</p>
                    <p className="mt-1 font-bold text-[#0B1B3A]">
                      {employeeName}
                    </p>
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

export default AparnaaReport;
