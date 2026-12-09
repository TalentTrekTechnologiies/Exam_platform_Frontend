// src/components/Layout/Layout.jsx
import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";
import MobileNav from "./MobileNav";
import { Link, useLocation } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { readAdmin, api, ApiError } from "../../lib/api";
import { SETUP_STEPS, stepIndexOf } from "../../lib/setupSteps";

const Layout = ({ children, title, subtitle }) => {
  // ADDED: Retrieve admin data from localStorage
  const admin = readAdmin();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Which setup step this page is, if any: drives "Step 3 of 7" above the
  // page and the Previous / Next bar below it.
  const { pathname } = useLocation();
  const stepIndex = stepIndexOf(pathname);
  const prevStep = stepIndex > 0 ? SETUP_STEPS[stepIndex - 1] : null;
  const nextStep = stepIndex >= 0 && stepIndex < SETUP_STEPS.length - 1 ? SETUP_STEPS[stepIndex + 1] : null;

  /*
   * The exam every admin page works on is remembered in this browser. When it
   * is deleted -- by someone else, or from another computer -- every page in
   * this browser answered "Exam not found" and nothing offered a way out,
   * which read as the exams having vanished. A remembered exam that no longer
   * exists, or belongs to another account, is forgotten here, and the page
   * reloads to its exam list.
   */
  useEffect(() => {
    const examId = localStorage.getItem("examId");
    if (!examId) return;
    api.get(`/admin/exam/${examId}`).catch((e) => {
      if (e instanceof ApiError && (e.status === 404 || e.status === 403)) {
        localStorage.removeItem("examId");
        localStorage.removeItem("slotId");
        window.location.reload();
      }
    });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} isMobile={isMobile} />
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} isMobile={isMobile} onClose={() => setSidebarOpen(false)} />
        <MobileNav isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main
          className={`flex-1 transition-all duration-300 ${
            !isMobile && sidebarOpen ? "ml-64" : "ml-0"
          }`}
        >
          <div className="p-6 md:p-8">
            {stepIndex >= 0 && (
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Step {stepIndex + 1} of {SETUP_STEPS.length} · {SETUP_STEPS[stepIndex].hint}
              </p>
            )}
            {title && (
              <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{title}</h1>
                {/* UPDATED: Dynamic welcome message based on admin data */}
                <p className="text-gray-500 mt-1">
                  {/* A greeting belongs on the dashboard, not under "Publish
                      Exam". Pages say what they are for, or say nothing. */}
                  {subtitle ?? admin?.collegeName ?? ""}
                </p>
              </div>
            )}
            {children}

            {stepIndex >= 0 && (
              <div className="mt-10 flex items-center justify-between gap-4 border-t border-gray-200 pt-6">
                {prevStep ? (
                  <Link to={prevStep.path} className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-800">
                    <FiArrowLeft /> {prevStep.label}
                  </Link>
                ) : <span />}
                {nextStep ? (
                  <Link to={nextStep.path} className="exam-action-primary flex items-center gap-2">
                    Next: {nextStep.label} <FiArrowRight />
                  </Link>
                ) : (
                  <Link to="/admin/monitor" className="exam-action-primary flex items-center gap-2">
                    On the day: Live Monitor <FiArrowRight />
                  </Link>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;