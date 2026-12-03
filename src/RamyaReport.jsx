import { useState, useEffect, useRef } from "react";

const API_URL = "https://office-worklog-backend.onrender.com";

const SHOPIFY_OPTIONS = [
  "Product added / included",
  "Product excluded / removed",
  "Product title or description updated",
  "Product size / colour variations updated",
  "Product pricing updated",
  "Product images or videos updated",
  "Inventory / stock updated",
  "Collections or categories updated",
  "Combo / bundle products updated",
  "Product tags or metafields updated",
  "Theme or layout customization",
  "Homepage, banner, or section changes",
  "Navigation / menu changes",
  "Product page display changes",
  "Colour swatches / variant image grouping",
  "Shopify app / extension settings",
  "Discounts / offers updated",
  "SEO / meta details updated",
  "Shipping / payment settings",
  "Other Shopify store changes",
];

const VIDEO_OPTIONS = [
  "Sabarigirivasa video",
  "Ladyo video",
  "Concept / script preparation",
  "Scene-by-scene planning",
  "AI prompt preparation",
  "AI video generation",
  "Product showcase video",
  "Editing / transitions",
  "Review / revisions",
  "Final export / delivery",
];

const SHOPIFY_PRESETS = {
  "Product added / included": "Added the required product to the Shopify store, entered the product information, assigned it to the relevant collection, and checked that it displays correctly on the website.",
  "Product excluded / removed": "Removed the selected product from the Shopify store or relevant sales collection and checked that it no longer appears in the intended storefront location.",
  "Product title or description updated": "Reviewed and updated the product title and description to match the latest content requirements. Checked the updated information on the product page.",
  "Product size / colour variations updated": "Added or updated the required size and colour variants, checked the available variant combinations, and verified that the options display correctly on the product page.",
  "Product pricing updated": "Updated product prices based on the revised price list and reviewed the affected product listings to confirm that the displayed prices are correct.",
  "Product images or videos updated": "Uploaded or replaced the required product images or videos, checked the media order, and verified that the updated visuals display correctly on the product page.",
  "Inventory / stock updated": "Updated the available inventory and stock quantities for the selected products and checked the stock status displayed on the website.",
  "Collections or categories updated": "Added, removed, or reorganized products in the relevant collections or categories and verified the collection display on the storefront.",
  "Combo / bundle products updated": "Worked on the combo or bundle product setup, including the required product details, pricing, images, and collection placement. Verified the combo presentation on the website.",
  "Product tags or metafields updated": "Updated the relevant product tags or metafields and checked that the information is saved correctly and used in the intended storefront sections.",
  "Theme or layout customization": "Updated the Shopify theme layout based on the requested design changes and reviewed the affected sections to ensure that the storefront layout remains consistent.",
  "Homepage, banner, or section changes": "Updated the homepage banner or requested website section, checked the image and content placement, and reviewed the display across the relevant screen sizes.",
  "Navigation / menu changes": "Updated the website navigation or menu structure, arranged the required links, and tested the menu items to confirm that they lead to the correct pages.",
  "Product page display changes": "Adjusted the product page layout or display elements according to the requirements and checked the product information, images, variants, and page presentation.",
  "Colour swatches / variant image grouping": "Configured the product colour swatches or variant image grouping and tested the colour selection to confirm that the corresponding product images display correctly.",
  "Shopify app / extension settings": "Reviewed and updated the relevant Shopify app or extension settings and checked the related storefront functionality after the changes.",
  "Discounts / offers updated": "Created or updated the requested discount or promotional offer, reviewed the applicable products and conditions, and checked the offer configuration.",
  "SEO / meta details updated": "Updated the relevant SEO fields, page title, meta description, or product metadata and checked that the revised details were saved.",
  "Shipping / payment settings": "Reviewed and updated the required shipping or payment settings and checked the configuration against the requested setup.",
  "Other Shopify store changes": "Completed the requested Shopify store changes and reviewed the affected pages or settings to confirm that the updates are reflected correctly.",
};

const VIDEO_PRESETS = {
  "Sabarigirivasa video": "Worked on the Sabarigirivasa video by preparing or refining the visual sequence, animating the supplied visuals, and reviewing the generated output for consistency with the intended concept.",
  "Ladyo video": "Worked on the LadyO promotional video, reviewed the product presentation, and refined the generated scenes to align with the campaign requirements.",
  "Concept / script preparation": "Developed the video concept and prepared the script or dialogue flow, keeping the product message, target audience, and intended visual style in mind.",
  "Scene-by-scene planning": "Planned the video sequence scene by scene, including the visual direction, subject placement, camera framing, and transitions required for the final output.",
  "AI prompt preparation": "Prepared and refined AI generation prompts with clear instructions for the subject, product details, camera movement, scene composition, and visual consistency.",
  "AI video generation": "Generated AI video content using the prepared prompts and reference visuals, then reviewed the output for accuracy, continuity, and overall quality.",
  "Product showcase video": "Created a product-focused video sequence highlighting the product design, features, fit, and key visual details while maintaining the required product appearance.",
  "Editing / transitions": "Edited the generated video scenes, adjusted the sequence and transitions, and refined the pacing to improve the overall presentation.",
  "Review / revisions": "Reviewed the generated video against the reference and requirements, identified areas that needed correction, and made or documented the required revisions.",
  "Final export / delivery": "Prepared the final video output, checked the exported file for visual and playback issues, and organized it for review or delivery.",
};

const createTodayTask = () => ({
  project: "LadyO",
  category: "shopify",
  selectedOptions: [],
  optionDescriptions: {},
  task: "",
});

function RamyaReport({ onBack, employeeEmail, employeeName = "Ramya S" }) {
  const [login, setLogin] = useState("10:00 AM");
  const [logout, setLogout] = useState("6:30 PM");
  const [todayTasks, setTodayTasks] = useState([createTodayTask()]);
  const [expandedTodayTasks, setExpandedTodayTasks] = useState([0]);
  const [tomorrowTasks, setTomorrowTasks] = useState([""]);
  const [showTomorrowSection, setShowTomorrowSection] = useState(true);
  const [optionSearch, setOptionSearch] = useState({});
  const [gmailStatus, setGmailStatus] = useState({
    connected: false,
    email: null,
  });
  const [gmailMessage, setGmailMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const gmailPollRef = useRef(null);

  const reportDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const emailSubject = `Daily Work Report - ${employeeName} - ${reportDate}`;

  const updateTodayTask = (index, field, value) => {
    setTodayTasks((current) =>
      current.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addTodayTask = () => {
    setTodayTasks((current) => {
      const nextIndex = current.length;
      setExpandedTodayTasks([nextIndex]);
      return [...current, createTodayTask()];
    });
  };

  const toggleTodayTaskCard = (index) => {
    setExpandedTodayTasks((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index]
    );
  };

  const collapseTodayTask = (index) => {
    setExpandedTodayTasks((current) => current.filter((item) => item !== index));
  };

  const askToRemove = (title, message, onConfirm) => {
    setConfirmAction({ title, message, onConfirm });
  };

  const removeTodayTask = (index) => {
    askToRemove(
      "Remove this work item?",
      "This work item, its selected activities and edited descriptions will be removed from the report. This cannot be undone.",
      () => {
        setTodayTasks((current) => current.filter((_, i) => i !== index));
        setExpandedTodayTasks((current) =>
          current.filter((item) => item !== index).map((item) => item > index ? item - 1 : item)
        );
        setConfirmAction(null);
      }
    );
  };

  const addTomorrowTask = () => {
    setTomorrowTasks((current) => [...current, ""]);
  };

  const updateTomorrowTask = (index, value) => {
    setTomorrowTasks((current) =>
      current.map((task, i) => (i === index ? value : task))
    );
  };

  const removeTomorrowTask = (index) => {
    askToRemove(
      "Remove this planned task?",
      "This task will be removed from tomorrow's report. This cannot be undone.",
      () => {
        setTomorrowTasks((current) => current.filter((_, i) => i !== index));
        setConfirmAction(null);
      }
    );
  };

  const removeTomorrowSection = () => {
    askToRemove(
      "Remove tomorrow's section?",
      "The entire tomorrow section and all tasks entered in it will be removed from this report. This cannot be undone.",
      () => {
        setShowTomorrowSection(false);
        setTomorrowTasks([]);
        setConfirmAction(null);
      }
    );
  };

  const restoreTomorrowSection = () => {
    setShowTomorrowSection(true);
    setTomorrowTasks((current) => (current.length ? current : [""]));
  };

  const toggleCategory = (index, category) => {
    updateTodayTask(index, "category", category);
    updateTodayTask(index, "selectedOptions", []);
    updateTodayTask(index, "optionDescriptions", {});
    setOptionSearch((current) => ({ ...current, [index]: "" }));
  };

  const toggleActivity = (index, option, category) => {
    const item = todayTasks[index];
    const selected = item.selectedOptions || [];
    const isSelected = selected.includes(option);

    if (isSelected) {
      updateTodayTask(
        index,
        "selectedOptions",
        selected.filter((value) => value !== option)
      );
      const nextDescriptions = { ...(item.optionDescriptions || {}) };
      delete nextDescriptions[option];
      updateTodayTask(index, "optionDescriptions", nextDescriptions);
      return;
    }

    const preset =
      category === "video"
        ? VIDEO_PRESETS[option]
        : SHOPIFY_PRESETS[option];

    updateTodayTask(index, "selectedOptions", [...selected, option]);
    updateTodayTask(index, "optionDescriptions", {
      ...(item.optionDescriptions || {}),
      [option]: preset || "",
    });
  };

  const updateActivityDescription = (index, option, value) => {
    const item = todayTasks[index];
    updateTodayTask(index, "optionDescriptions", {
      ...(item.optionDescriptions || {}),
      [option]: value,
    });
  };

  const getTaskEntries = (item) =>
    (item.selectedOptions || []).map((option) => ({
      title: option,
      description: (item.optionDescriptions || {})[option] || "",
    }));

  const groupedTodayTasks = todayTasks.reduce((groups, item) => {
    const entries = getTaskEntries(item).filter(
      (entry) => entry.title.trim() || entry.description.trim()
    );
    const hasOtherDetails = item.category === "other" && item.task.trim();

    if (!entries.length && !hasOtherDetails) return groups;

    const projectName = item.project.trim() || "Other Work";
    if (!groups[projectName]) groups[projectName] = [];
    groups[projectName].push({
      entries,
      otherDetails: hasOtherDetails ? item.task.trim() : "",
    });
    return groups;
  }, {});

  const report = `Dear Sir/Ma'am,

Working Hours (Login | Logout): ${login || "—"} | ${logout || "—"}

Today's Work

${Object.entries(groupedTodayTasks)
  .map(([project, items], projectIndex) => {
    const details = items
      .flatMap((item) => [
        ...item.entries.flatMap((entry) => [
          `   - ${entry.title}`,
          ...(entry.description.trim()
            ? [`     ${entry.description.trim().replace(/\n/g, "\n     ")}`]
            : []),
        ]),
        ...(item.otherDetails
          ? [`   - Details: ${item.otherDetails.replace(/\n/g, "\n     ")}`]
          : []),
      ])
      .join("\n");

    return `${projectIndex + 1}. Project: ${project}\n${details}`;
  })
  .join("\n\n") || "No work details added"}${
    showTomorrowSection
      ? `\n\nTomorrow's Tasks\n\n${tomorrowTasks
          .filter((task) => task.trim())
          .map((task, index) => `${index + 1}. ${task.trim()}`)
          .join("\n") || "No tasks added"}`
      : ""
  }

Thanks and regards,
${employeeName}`;

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setGmailMessage("Report copied successfully.");
    } catch {
      setGmailMessage("Unable to copy. Please copy the preview manually.");
    }
  };

  const checkGmailStatus = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/gmail/status?email=${encodeURIComponent(employeeEmail || "")}`,
        { credentials: "include" }
      );
      const data = await response.json();
      setGmailStatus(data);
      return data;
    } catch {
      setGmailMessage("Unable to check Gmail connection.");
      return null;
    }
  };

  useEffect(() => {
    checkGmailStatus();

    const handleWindowFocus = () => checkGmailStatus();
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      if (gmailPollRef.current) window.clearInterval(gmailPollRef.current);
    };
  }, []);

  const connectGmail = () => {
    const popup = window.open(
      `${API_URL}/auth/google`,
      "worklog-gmail-authorization",
      "width=600,height=720,menubar=no,toolbar=no,location=yes,resizable=yes,scrollbars=yes"
    );

    if (!popup) {
      setGmailMessage("Allow pop-ups for this website, then click Connect Gmail again.");
      return;
    }

    setGmailMessage("Complete Gmail authorization in the pop-up window.");

    if (gmailPollRef.current) window.clearInterval(gmailPollRef.current);

    gmailPollRef.current = window.setInterval(async () => {
      const data = await checkGmailStatus();

      if (data?.connected) {
        window.clearInterval(gmailPollRef.current);
        gmailPollRef.current = null;
        if (!popup.closed) popup.close();
        setGmailMessage("Gmail connected successfully.");
      } else if (popup.closed) {
        window.clearInterval(gmailPollRef.current);
        gmailPollRef.current = null;
      }
    }, 1500);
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
          subject: emailSubject,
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
  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  const renderActivityButtons = (index, category) => {
    const options = category === "video" ? VIDEO_OPTIONS : SHOPIFY_OPTIONS;
    const selected = todayTasks[index].selectedOptions || [];
    const search = optionSearch[index] || "";
    const filtered = options.filter((option) =>
      option.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {category === "video" ? "Video activities" : "Shopify activities"}
            </p>
            <p className="text-xs text-slate-500">
              Select all activities that apply. Each selection adds an editable description.
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
            {selected.length} selected
          </span>
        </div>

        <input
          value={search}
          onChange={(event) =>
            setOptionSearch((current) => ({
              ...current,
              [index]: event.target.value,
            }))
          }
          placeholder="Search activities..."
          className={`${inputClass} mb-3`}
        />

        <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 sm:grid-cols-2">
          {filtered.map((option) => {
            const isSelected = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleActivity(index, option, category)}
                className={`min-h-9 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium leading-snug transition ${
                  isSelected
                    ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                {isSelected ? "✓ " : "+ "}
                {option}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-2 text-sm text-slate-500">No matching activities.</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 text-slate-900">
      <header className="flex w-full items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#0B1B3A] text-xl font-bold text-white">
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
            {employeeName} · Full Stack Developer
          </p>
        </div>

        <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(350px,1fr)]">
          <div className="min-w-0 space-y-5">
            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold">Working Hours</h2>
                <p className="text-xs text-slate-500">
                  Default timings are prefilled. Change them if needed.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Login</span>
                  <input
                    value={login}
                    onChange={(event) => setLogin(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label>
                  <span className={labelClass}>Logout</span>
                  <input
                    value={logout}
                    onChange={(event) => setLogout(event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Today's Work</h2>
                  <p className="text-xs text-slate-500">
                    Add a work item for each project. Choose activities to auto-fill descriptions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTodayTask}
                  className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
                >
                  + Add work item
                </button>
              </div>

              <div className="space-y-4">
                {todayTasks.map((item, index) => {
                  const categoryOptions =
                    item.category === "video"
                      ? VIDEO_OPTIONS
                      : item.category === "shopify"
                      ? SHOPIFY_OPTIONS
                      : [];
                  const selected = item.selectedOptions || [];
                  const descriptionCount = selected.filter(
                    (option) => (item.optionDescriptions || {})[option]?.trim()
                  ).length;
                  const isExpanded = expandedTodayTasks.includes(index);
                  const selectedSummary = selected.length
                    ? `${selected.length} activities selected`
                    : item.category === "other" && item.task.trim()
                    ? "Work details added"
                    : "No activities selected";

                  return (
                    <article
                      key={index}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <div className="flex items-center gap-3 bg-slate-50 px-4 py-3 md:px-5">
                        <button
                          type="button"
                          onClick={() => toggleTodayTaskCard(index)}
                          aria-expanded={isExpanded}
                          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Work item {index + 1}
                            </p>
                            <p className="mt-1 truncate font-semibold text-slate-900">
                              {item.project.trim() || "New project"}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.category === "video" ? "AI video creation" : item.category === "other" ? "Other work" : "Shopify updates"} · {selectedSummary}
                            </p>
                          </div>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-lg text-slate-600">
                            {isExpanded ? "−" : "+"}
                          </span>
                        </button>
                        {todayTasks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTodayTask(index)}
                            className="shrink-0 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      {isExpanded && <div className="space-y-4 border-t border-slate-200 p-4 md:p-5">
                        <label className="block">
                          <span className={labelClass}>Project / client</span>
                          <input
                            placeholder="Example: LadyO"
                            value={item.project}
                            onChange={(event) =>
                              updateTodayTask(index, "project", event.target.value)
                            }
                            className={inputClass}
                          />
                        </label>

                        <div>
                          <span className={labelClass}>Choose work category</span>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { value: "shopify", label: "Shopify updates" },
                              { value: "video", label: "AI video creation" },
                              { value: "other", label: "Other work" },
                            ].map((category) => {
                              const active = item.category === category.value;
                              return (
                                <button
                                  key={category.value}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleCategory(index, category.value)}
                                  className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                                    active
                                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                                  }`}
                                >
                                  {active ? "✓ " : ""}
                                  {category.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {item.category !== "other" &&
                          renderActivityButtons(index, item.category || "shopify")}

                        {selected.length > 0 && (
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="text-sm font-semibold text-slate-800">
                                  Activity descriptions
                                </h3>
                                <p className="text-xs text-slate-500">
                                  Preset descriptions are editable. Adjust them to match the work you actually completed.
                                </p>
                              </div>
                              <span className="text-xs text-slate-500">
                                {descriptionCount} of {selected.length} described
                              </span>
                            </div>

                            {selected.map((option) => (
                              <div
                                key={option}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                              >
                                <div className="mb-2 flex items-start justify-between gap-3">
                                  <p className="text-sm font-semibold text-slate-800">
                                    {option}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleActivity(index, option, item.category)
                                    }
                                    className="shrink-0 rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                                  >
                                    Deselect
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  value={(item.optionDescriptions || {})[option] || ""}
                                  onChange={(event) =>
                                    updateActivityDescription(
                                      index,
                                      option,
                                      event.target.value
                                    )
                                  }
                                  className={`${inputClass} resize-y`}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {item.category === "other" && (
                          <label className="block">
                            <span className={labelClass}>Work details</span>
                            <textarea
                              rows={4}
                              placeholder="Describe the work completed, steps taken, and outcome."
                              value={item.task}
                              onChange={(event) =>
                                updateTodayTask(index, "task", event.target.value)
                              }
                              className={`${inputClass} resize-y`}
                            />
                          </label>
                        )}
                        <div className="flex justify-end border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            onClick={() => collapseTodayTask(index)}
                            className="rounded-lg bg-[#0B1B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                          >
                            Done · Collapse
                          </button>
                        </div>
                      </div>}
                    </article>
                  );
                })}
              </div>
            </section>

            {showTomorrowSection ? (
              <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Tomorrow's Tasks</h2>
                    <p className="text-xs text-slate-500">
                      Add the work planned for the next working day.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addTomorrowTask}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
                  >
                    + Add task
                  </button>
                </div>

                <div className="space-y-3">
                  {tomorrowTasks.map((task, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <label
                          htmlFor={`tomorrow-${index}`}
                          className="text-sm font-semibold text-slate-700"
                        >
                          Task {index + 1}
                        </label>
                        <button
                          type="button"
                          onClick={() => removeTomorrowTask(index)}
                          className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200"
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        id={`tomorrow-${index}`}
                        rows={2}
                        placeholder="What do you plan to work on?"
                        value={task}
                        onChange={(event) =>
                          updateTomorrowTask(index, event.target.value)
                        }
                        className={`${inputClass} resize-y`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={removeTomorrowSection}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    Remove tomorrow's section
                  </button>
                </div>
              </section>
            ) : (
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-600">
                  Tomorrow's section is removed from this report.
                </p>
                <button
                  type="button"
                  onClick={restoreTomorrowSection}
                  className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
                >
                  + Restore tomorrow's section
                </button>
              </section>
            )}
          </div>

          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:sticky xl:top-6">
            <div className="border-b border-slate-200 px-5 py-4">
              <p className="text-xs font-bold tracking-widest text-blue-800">
                LIVE PREVIEW
              </p>
              <h2 className="mt-1 text-lg font-bold">Your email</h2>
              <p className="mt-1 text-xs text-slate-500">
                This is the content that will be copied or sent.
              </p>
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

                <div className="space-y-5 px-5 py-6 sm:px-7">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500">Email subject</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {emailSubject}
                    </p>
                  </div>

                  <p className="text-sm leading-6 text-slate-700">Dear Sir/Ma'am,</p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Login</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {login || "—"}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-500">Logout</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {logout || "—"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                      Today's Work
                    </h4>
                    <div className="mt-3 space-y-3">
                      {Object.entries(groupedTodayTasks).length === 0 ? (
                        <p className="rounded-md bg-slate-50 p-4 text-sm italic text-slate-400">
                          No work details added
                        </p>
                      ) : (
                        Object.entries(groupedTodayTasks).map(([project, items], index) => (
                          <div key={project} className="rounded-md bg-slate-50 p-4">
                            <p className="text-sm font-bold text-slate-800">
                              {index + 1}. Project: {project}
                            </p>
                            <div className="mt-2 space-y-3">
                              {items.map((item, itemIndex) => (
                                <div key={itemIndex} className="space-y-2">
                                  {item.entries.map((entry) => (
                                    <div key={entry.title} className="text-sm leading-5 text-slate-700">
                                      <p className="font-semibold">- {entry.title}</p>
                                      {entry.description.trim() && (
                                        <p className="ml-3 whitespace-pre-wrap text-slate-600">
                                          {entry.description}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                  {item.otherDetails && (
                                    <p className="whitespace-pre-wrap text-sm leading-5 text-slate-700">
                                      - Details: {item.otherDetails}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {showTomorrowSection && (
                    <div>
                      <h4 className="border-l-4 border-[#F5B921] pl-3 text-base font-bold text-[#0B1B3A]">
                        Tomorrow's Tasks
                      </h4>
                      <div className="mt-3 space-y-2">
                        {tomorrowTasks.filter((task) => task.trim()).length === 0 ? (
                          <p className="rounded-md bg-slate-50 p-4 text-sm italic text-slate-400">
                            No tasks added
                          </p>
                        ) : (
                          tomorrowTasks
                            .filter((task) => task.trim())
                            .map((task, index) => (
                              <p
                                key={index}
                                className="rounded-md bg-slate-50 p-3 text-sm leading-5 text-slate-700"
                              >
                                {index + 1}. {task}
                              </p>
                            ))
                        )}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-700">
                    <p>Thanks and regards,</p>
                    <p className="mt-1 font-bold text-[#0B1B3A]">{employeeName}</p>
                  </div>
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
                disabled={!employeeEmail || !gmailStatus.connected || sending}
                className="w-full rounded-lg bg-[#0B1B3A] px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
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

      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmAction(null);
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

export default RamyaReport;
