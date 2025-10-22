"use client";
import { createContext, useState, useEffect } from "react";

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("token") || null;
    }
    return null;
  });
  const isBrowser = typeof window !== "undefined";

  const apiUrl = "https://7ai-backend.vercel.app/api";

  const Login = async (email, password) => {
    try {
      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log("Backend Response:", data);

      if (response.ok && data.token) {
        setToken(data.token);
        if (isBrowser) localStorage.setItem("token", data.token);
        return true;
      } else {
        alert(data.message || "Login Failed");
        return false;
      }
    } catch (error) {
      console.error("Login Error:", error);
      return false;
    }
  };

  const logout = () => {
    setToken(null);
    if (isBrowser) localStorage.removeItem("token");
  };

  const createaiNavbar = async (FormData) => {
    try {
      const res = await fetch(`${apiUrl}/navbar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(FormData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Navbar:", error);
    }
  };

  const getaiNavbar = async () => {
    try {
      const res = await fetch(`${apiUrl}/navbar`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [];
    } catch (error) {
      console.error("Failed to get Navbar:", error);
      return [];
    }
  };

  const updateaiNavbar = async (id, formData) => {
    try {
      if (!id) throw new Error("Navbar ID is required for update");
      const res = await fetch(`${apiUrl}/navbar/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Navbar:", error);
    }
  };

  const deleteNavbar = async (id) => {
    try {
      const res = await fetch(`${apiUrl}/navbar/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Navbar:", error);
    }
  };

  const createHero = async (formData) => {
    if (!formData.heroimg || typeof formData.heroimg !== "string") {
      return alert("Hero image must be a valid URL string!");
    }

    // Ensure all icons have string paths
    formData.icons = formData.icons.map((icon) => ({
      iconimg: icon.iconimg || "", // must be string
      iconDescription: icon.iconDescription || "",
    }));

    try {
      const res = await fetch(`${apiUrl}/hero`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Hero:", error);
    }
  };

  const getHero = async () => {
    try {
      const res = await fetch(`${apiUrl}/hero`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Hero:", error);
      return [0];
    }
  };

  const updateHero = async (formData, id) => {
    if (!id) return alert("No Hero selected for update!");

    // Ensure heroimg and icons are strings
    if (!formData.heroimg || typeof formData.heroimg !== "string") {
      return alert("Hero image must be a valid URL string!");
    }
    formData.icons = formData.icons.map((icon) => ({
      iconimg: icon.iconimg || "",
      iconDescription: icon.iconDescription || "",
    }));

    try {
      const res = await fetch(`${apiUrl}/hero/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Hero:", error);
    }
  };

  const deleteHero = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/hero/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Hero:", error);
    }
  };

  const getProductivity = async () => {
    try {
      const res = await fetch(`${apiUrl}/productivity`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Productivity:", error);
      return [0];
    }
  };

  const createProducticity = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/productivity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Productivity:", error);
    }
  };

  const updateProductivity = async (formData, id) => {
    try {
      const res = await fetch(`${apiUrl}/productivity/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Productivity:", error);
    }
  };
  const deleteProductivity = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/productivity/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Productivity:", error);
    }
  };

  const getinstructor = async () => {
    try {
      const res = await fetch(`${apiUrl}/instructor`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Instructor:", error);
      return [0];
    }
  };

  const createInstructor = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/instructor`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Instructor:", error);
    }
  };

  const updateInstructor = async (formData, id) => {
    try {
      const res = await fetch(`${apiUrl}/instructor/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Instructor:", error);
    }
  };

  const deleteInstructor = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/instructor/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Instructor:", error);
    }
  };

  const getCourse = async () => {
    try {
      const res = await fetch(`${apiUrl}/course`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Course:", error);
      return [0];
    }
  };

  const createCourse = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/course`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Course:", error);
    }
  };

  const updateCourse = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/course/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Course:", error);
    }
  };
  const deleteCourse = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/course/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Course:", error);
    }
  };

  const getSkill = async () => {
    try {
      const res = await fetch(`${apiUrl}/skill`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Skill:", error);
      return [0];
    }
  };

  const createSkill = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/skill`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Skill:", error);
    }
  };

  const updateSkill = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/skill/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Skill:", error);
    }
  };

  const deleteSkill = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/skill/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Skill:", error);
    }
  };

  const getPromote = async () => {
    try {
      const res = await fetch(`${apiUrl}/promote`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Promote:", error);
      return [0];
    }
  };

  const createPromote = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/promote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Promote:", error);
    }
  };

  const updatePromote = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/promote/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Promote:", error);
    }
  };

  const deletePromote = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/promote/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Promote:", error);
    }
  };

  const getSenior = async () => {
    try {
      const res = await fetch(`${apiUrl}/senior`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Senior:", error);
      return [0];
    }
  };

  const createSenior = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/senior`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Senior:", error);
    }
  };

  const updateSenior = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/senior/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Senior:", error);
    }
  };

  const deleteSenior = async (id) => {
    if (!id) return alert("No ID provided!");

    try {
      const res = await fetch(`${apiUrl}/senior/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!res.ok) {
        throw new Error(`Server responded with status: ${res.status}`);
      }

      const data = await res.json();
      console.log("delete data:", data);
      return data; // response should be { success: true } or similar
    } catch (error) {
      console.error("Failed to delete Senior:", error);
      return null; // so you can check failure in UI
    }
  };

  const getTestimonial = async () => {
    try {
      const res = await fetch(`${apiUrl}/testimonial`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Testimonial:", error);
      return [0];
    }
  };

  const createTestimonial = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/testimonial`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Testimonial:", error);
    }
  };

  const updateTestimonial = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/testimonial/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Testimonial:", error);
    }
  };

  const deleteTestimonial = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/testimonial/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Testimonial:", error);
    }
  };

  const getWhat = async () => {
    try {
      const res = await fetch(`${apiUrl}/what`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get What:", error);
      return [0];
    }
  };

  const createWhat = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/what`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create What:", error);
    }
  };

  const updateWhat = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/what/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update What:", error);
    }
  };

  const deleteWhat = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/what/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete What:", error);
    }
  };

  const getCurricullum = async () => {
    try {
      const res = await fetch(`${apiUrl}/curricullum`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Curricullum:", error);
      return [0];
    }
  };

  const createCurricullum = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/curricullum`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Curricullum:", error);
    }
  };

  const updateCurricullum = async (formData, id) => {
    try {
      const res = await fetch(`${apiUrl}/curricullum/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Curricullum:", error);
    }
  };

  const deleteCurricullum = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/curricullum/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Curricullum:", error);
    }
  };

  const getCertificate = async () => {
    try {
      const res = await fetch(`${apiUrl}/certificate`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || [0];
    } catch (error) {
      console.error("Failed to get Certificate:", error);
      return [0];
    }
  };

  const createCertificate = async (formData) => {
    if (!formData) return alert("No form data provided!");

    try {
      const res = await fetch(`${apiUrl}/certificate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData), // ✅ Now it's valid
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Certificate:", error);
    }
  };

  const updateCertificate = async (formData, id) => {
    try {
      const res = await fetch(`${apiUrl}/certificate/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Certificate:", error);
    }
  };

  const deleteCertificate = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/certificate/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Certificate:", error);
    }
  };

  const getPricing = async () => {
    try {
      const res = await fetch(`${apiUrl}/pricing`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || []; // ✅ return empty array instead of [0]
    } catch (error) {
      console.error("Failed to get Pricing:", error);
      return [];
    }
  };

  const createPricing = async (formData) => {
    // ✅ Accept data as param
    try {
      const res = await fetch(`${apiUrl}/pricing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Pricing:", error);
    }
  };

  const updatePricing = async (id, formData) => {
    // ✅ ID first (cleaner)
    try {
      const res = await fetch(`${apiUrl}/pricing/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Pricing:", error);
    }
  };

  const deletePricing = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/pricing/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Pricing:", error);
    }
  };

  const getFAQS = async () => {
    try {
      const res = await fetch(`${apiUrl}/faqs`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || []; // ✅ return empty array instead of [0]
    } catch (error) {
      console.error("Failed to get FAQS:", error);
      return [];
    }
  };

  const createFAQS = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/faqs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create FAQS:", error);
    }
  };

  const updateFAQS = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/faqs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update FAQS:", error);
    }
  };

  const deleteFAQS = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/faqs/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete FAQS:", error);
    }
  };

  const getQuestion = async () => {
    try {
      const res = await fetch(`${apiUrl}/question`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || []; // ✅ return empty array instead of [0]
    } catch (error) {
      console.error("Failed to get Question:", error);
      return [];
    }
  };

  const createQuestion = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/question`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Question:", error);
    }
  };

  const updateQuestion = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/question/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Question:", error);
    }
  };

  const deleteQuestion = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/question/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Question:", error);
    }
  };

  const getFooter = async () => {
    try {
      const res = await fetch(`${apiUrl}/footer`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("Backend Response:", data);
      return data || []; // ✅ return empty array instead of [0]
    } catch (error) {
      console.error("Failed to get Footer:", error);
      return [];
    }
  };

  const createFooter = async (formData) => {
    try {
      const res = await fetch(`${apiUrl}/footer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("create data:", data);
      return data;
    } catch (error) {
      console.error("Failed to create Footer:", error);
    }
  };

  const updateFooter = async (id, formData) => {
    try {
      const res = await fetch(`${apiUrl}/footer/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      console.log("update data:", data);
      return data;
    } catch (error) {
      console.error("Failed to update Footer:", error);
    }
  };

  const deleteFooter = async (id) => {
    if (!id) return alert("No ID provided!");
    try {
      const res = await fetch(`${apiUrl}/footer/${id}`, {
        method: "DELETE",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      const data = await res.json();
      console.log("delete data:", data);
      return data;
    } catch (error) {
      console.error("Failed to delete Footer:", error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        Login,
        token,
        logout,
        isBrowser,
        createaiNavbar,
        getaiNavbar,
        updateaiNavbar,
        deleteNavbar,

        createHero,
        getHero,
        updateHero,
        deleteHero,

        getProductivity,
        createProducticity,
        updateProductivity,
        deleteProductivity,

        getinstructor,
        createInstructor,
        updateInstructor,
        deleteInstructor,

        getCourse,
        createCourse,
        updateCourse,
        deleteCourse,

        getSkill,
        createSkill,
        updateSkill,
        deleteSkill,

        getPromote,
        createPromote,
        updatePromote,
        deletePromote,

        getSenior,
        createSenior,
        updateSenior,
        deleteSenior,

        getTestimonial,
        createTestimonial,
        updateTestimonial,
        deleteTestimonial,

        getWhat,
        createWhat,
        updateWhat,
        deleteWhat,

        getCurricullum,
        createCurricullum,
        updateCurricullum,
        deleteCurricullum,

        getCertificate,
        createCertificate,
        updateCertificate,
        deleteCertificate,

        getPricing,
        createPricing,
        updatePricing,
        deletePricing,

        getFAQS,
        createFAQS,
        updateFAQS,
        deleteFAQS,

        getQuestion,
        createQuestion,
        updateQuestion,
        deleteQuestion,

        getFooter,
        createFooter,
        updateFooter,
        deleteFooter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
