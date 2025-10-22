"use client";

import React, { useEffect, useState } from "react";
import {
  LogOut,
  Home,
  Menu,
  Navigation,
  BanknoteArrowDown,
  VideoIcon,
  BookAIcon,
  BookAudio,
  BadgeCentIcon,
  ConciergeBell,
  LucideEye,
  Command,
  FileQuestion,
  Cuboid,
  CreditCardIcon,
  LucideFileQuestionMark,
  FileQuestionMark,
  FootprintsIcon,
} from "lucide-react";
import Navbar from "@/components/7aiNav/Navbar";
import Hero from "@/components/7aiHero/Hero";
import Productivity from "@/components/7aiProductivity/Productivity";
import { useContext } from "react";
import { AppContext } from "@/appContext/AppContext";
import { useRouter } from "next/navigation";
import Instructor from "@/components/7aiInstructor/Instructor";
import Course from "@/components/7aiCourse/Course";
import Skill from "@/components/7aiSkill/Skill";
import Promote from "@/components/7aiPromote/Promote";
import Senior from "@/components/7aiSenior/Senior";
import Testimonial from "@/components/7aiTestimonial/Testimonial";
import What from "@/components/7aiWhat/What";
import Curricullum from "@/components/7aiCurriculum/Curricullum";
import Certificate from "@/components/7aiCertificate/Certificate";
import Pricing from "@/components/7aiPricing/Pricing";
import FAQS from "@/components/7aiFAQS/FAQS";
import Questions from "@/components/7aiQuestions/Questions";
import Footer from "@/components/7aiFooter/Footer";

const Page = () => {
  const [open, setOpen] = useState(true);
  const { logout, token } = useContext(AppContext);
  const [activeView, setActiveView] = useState("home");
  const router = useRouter();

  const handleLogout = () => {
    logout();
    console.log("User logged out");
    alert("Logged out successfully!");
    router.push("/login");
  };

  useEffect(() => {
    if (!token) {
      router.replace("/login");
    }
  }, []);

  return (
    <div className="flex bg-gray-100 h-screen">
      <div
        className={`${
          open ? "w-64" : "w-20"
        } bg-white shadow-lg relative  flex flex-col justify-between transition-all duration-300`}
      >
        <div>
          <div className="flex items-center justify-between p-4 border-b">
            <h1
              className={`text-xl font-semibold text-gray-800 transition-all duration-300 ${
                !open && "hidden"
              }`}
            >
              Dashboard
            </h1>
            <button onClick={() => setOpen(!open)}>
              <Menu size={22} className="text-gray-600" />
            </button>
          </div>

          <nav className="mt-6 flex flex-col space-y-3 px-3 h-[calc(100vh-164px)] overflow-y-auto ">
            <button
              onClick={() => setActiveView("home")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <Home size={20} />
              {open && <span>Home</span>}
            </button>

            <button
              onClick={() => setActiveView("navbar")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <Navigation size={20} />
              {open && <span>Navbar</span>}
            </button>
            <button
              onClick={() => setActiveView("hero")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <BanknoteArrowDown size={20} />
              {open && <span>Hero</span>}
            </button>
            <button
              onClick={() => setActiveView("productivity")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <VideoIcon size={20} />
              {open && <span>Productivity</span>}
            </button>
            <button
              onClick={() => setActiveView("instructor")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <BookAIcon size={20} />
              {open && <span>Instructor</span>}
            </button>
            <button
              onClick={() => setActiveView("course")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <BookAudio size={20} />
              {open && <span>Course</span>}
            </button>
            <button
              onClick={() => setActiveView("skill")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <BadgeCentIcon size={20} />
              {open && <span>Skill</span>}
            </button>
            <button
              onClick={() => setActiveView("promote")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <ConciergeBell size={20} />
              {open && <span>Promote</span>}
            </button>
            <button
              onClick={() => setActiveView("senior")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <LucideEye size={20} />
              {open && <span>Senior</span>}
            </button>
            <button
              onClick={() => setActiveView("testimonial")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <Command size={20} />
              {open && <span>Testimonial</span>}
            </button>
            <button
              onClick={() => setActiveView("what")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <FileQuestion size={20} />
              {open && <span>What</span>}
            </button>
            <button
              onClick={() => setActiveView("curriculum")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <Cuboid size={20} />
              {open && <span>Curriculum</span>}
            </button>
            <button
              onClick={() => setActiveView("certificate")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <CreditCardIcon size={20} />
              {open && <span>Certificate</span>}
            </button>
            <button
              onClick={() => setActiveView("pricing")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <CreditCardIcon size={20} />
              {open && <span>Pricing</span>}
            </button>
            <button
              onClick={() => setActiveView("faq")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <LucideFileQuestionMark size={20} />
              {open && <span>FAQ</span>}
            </button>
            <button
              onClick={() => setActiveView("questions")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <FileQuestionMark size={20} />
              {open && <span>Questions</span>}
            </button>
            <button
              onClick={() => setActiveView("footer")}
              className="flex items-start gap-3 text-gray-600 hover:bg-gray-100 p-2 rounded-lg"
            >
              <FootprintsIcon size={20} />
              {open && <span>Footer</span>}
            </button>
          </nav>
        </div>

        <div className="fixed bottom-4 left-4 ">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-2 rounded-lg text-red-600 hover:bg-red-500 hover:text-white transition"
          >
            <LogOut size={20} />
            {open && <span>Logout</span>}
          </button>
        </div>
      </div>

      <div className="flex-1 p-6">
        {activeView === "home" && (
          <>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome Back 👋
            </h2>
            <p className="text-gray-600">
              This is your main dashboard area. Add your content here.
            </p>
          </>
        )}

        {activeView === "navbar" && (
          <div>
            <Navbar />
          </div>
        )}

        {activeView === "hero" && (
          <div>
            <Hero />
          </div>
        )}
        {activeView === "productivity" && (
          <div>
            <Productivity />
          </div>
        )}
        {activeView === "instructor" && (
          <div>
            <Instructor />
          </div>
        )}
        {activeView === "course" && (
          <div>
            <Course />
          </div>
        )}
        {activeView === "skill" && (
          <div>
            <Skill />
          </div>
        )}
        {activeView === "promote" && (
          <div>
            <Promote />
          </div>
        )}
        {activeView === "senior" && (
          <div>
            <Senior />
          </div>
        )}
        {activeView === "testimonial" && (
          <div>
            <Testimonial />
          </div>
        )}
        {activeView === "what" && (
          <div>
            <What />
          </div>
        )}
        {activeView === "curriculum" && (
          <div>
            <Curricullum />
          </div>
        )}
        {activeView === "certificate" && (
          <div>
            <Certificate />
          </div>
        )}
        {activeView === "pricing" && (
          <div>
            <Pricing />
          </div>
        )}
        {activeView === "faq" && (
          <div>
            <FAQS />
          </div>
        )}
        {activeView === "questions" && (
          <div>
            <Questions />
          </div>
        )}
        {activeView === "footer" && (
          <div>
            <Footer />
          </div>
        )}
      </div>
    </div>
  );
};

export default Page;
