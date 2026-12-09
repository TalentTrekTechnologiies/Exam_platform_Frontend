// src/components/Layout/Sidebar.jsx
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiBook,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiLogOut,
  FiFileText,
  FiActivity,
  FiUploadCloud,
  FiSend,
  FiUserPlus,
  FiLayers,
  FiClock,
} from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import { API_BASE, PLATFORM_NAME, api, readAdmin } from "../../lib/api";

const Sidebar = ({ isOpen, isMobile, onClose }) => {
  // ✅ STEP 3: ADD THIS
  const admin = readAdmin();

  const navigate = useNavigate();
  const { logout } = useAuth();

  /*
   * The menu in the order an exam is actually set up, numbered, with the
   * exam it is working on named above it.
   *
   * It was one flat list in no particular order -- Import Paper sat seventh,
   * after Add Candidates, though it is the first thing anyone does -- and
   * nothing said which exam the pages were about. Staff could not tell what
   * came next, and edited one exam believing it was another.
   */
  const groups = [
    { title: null, items: [
      { path: "/admin/dashboard", icon: FiHome, label: "Dashboard" },
    ] },
    { title: "Set up this exam", items: [
      { path: "/admin/questions/import", icon: FiUploadCloud, label: "Import Paper", step: 1 },
      { path: "/admin/questions", icon: FiBook, label: "Questions", step: 2 },
      { path: "/admin/sections", icon: FiLayers, label: "Sections", step: 3 },
      { path: "/admin/slots", icon: FiClock, label: "Schedule", step: 4 },
      { path: "/admin/students/add", icon: FiUserPlus, label: "Add Candidates", step: 5 },
      { path: "/admin/settings", icon: FiSettings, label: "Exam Settings", step: 6 },
      { path: "/admin/publish", icon: FiSend, label: "Publish & Share", step: 7 },
    ] },
    { title: "On exam day", items: [
      { path: "/admin/monitor", icon: FiActivity, label: "Live Monitor" },
      { path: "/admin/reports", icon: FiBarChart2, label: "Results" },
    ] },
    { title: "College", items: [
      { path: "/admin/students", icon: FiUsers, label: "All Students" },
    ] },
  ];

  // The exam every page above works on.
  const examId = localStorage.getItem("examId");
  const [examTitle, setExamTitle] = useState("");
  useEffect(() => {
    if (!examId) { setExamTitle(""); return; }
    api.get(`/admin/exam/${examId}`).then((e) => setExamTitle(e?.title || "")).catch(() => setExamTitle(""));
  }, [examId]);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
    if (isMobile && onClose) {
      onClose();
    }
  };

  const sidebarClasses = `
    fixed top-0 left-0 h-full bg-gray-900 text-white z-30
    transition-all duration-300 ease-in-out
    ${isOpen ? "translate-x-0" : "-translate-x-full"}
    ${isMobile ? "w-72" : "w-64"}
    shadow-2xl
  `;

  return (
    <>
      {isMobile && isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20" onClick={onClose} />
      )}
      <aside className={sidebarClasses}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center space-x-3">
              {/* 🔥 UPDATED: Dynamic Logo from server */}
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                {admin?.collegeLogo ? (
                  <img 
                    src={`${API_BASE}/uploads/${admin?.collegeLogo}`} 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FiFileText className="text-white text-xl" />
                )}
              </div>
              <div>
                                <h1 className="text-xl font-bold truncate max-w-[140px]">
                  {admin?.collegeName || PLATFORM_NAME}
                </h1>
                <p className="text-xs text-gray-400">Admin Portal</p>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-800 px-6 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Working on</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className={`truncate text-sm font-semibold ${examTitle ? "text-white" : "text-gray-400"}`}>
                {examTitle || "No exam chosen"}
              </p>
              <NavLink to="/admin/dashboard" onClick={isMobile ? onClose : undefined}
                       className="shrink-0 text-xs font-semibold text-indigo-300 hover:text-white">
                {examTitle ? "Change" : "Choose"}
              </NavLink>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            {groups.map((group) => (
              <div key={group.title || "top"} className="mb-3">
                {group.title && (
                  <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    {group.title}
                  </p>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      // Exact matching: without this, /admin/questions also matches
                      // /admin/questions/import and two entries appear active at once.
                      end
                      onClick={isMobile ? onClose : undefined}
                      className={({ isActive }) => `
                        flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200
                        ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-lg"
                            : "text-gray-300 hover:bg-gray-800 hover:text-white"
                        }
                      `}
                    >
                      {item.step ? (
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gray-700 text-[11px] font-bold">
                          {item.step}
                        </span>
                      ) : (
                        <item.icon className="shrink-0 text-lg" />
                      )}
                      <span className="font-medium">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-800">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition-all duration-200"
            >
              <FiLogOut className="text-xl" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;