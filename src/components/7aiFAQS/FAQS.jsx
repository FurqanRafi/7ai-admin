"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const FAQsForm = () => {
  const { createFAQS, updateFAQS, deleteFAQS, getFAQS } =
    useContext(AppContext);
  const [formData, setFormData] = useState({
    questions: [{ question: "", answer: "" }],
  });

  const [mode, setMode] = useState(""); // create or update
  const [showForm, setShowForm] = useState(false);
  const [selectedFAQS, setSelectedFAQS] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const myRef = useRef(false);

  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const data = await getFAQS();
        toast.success("FAQS Data fetched successfully!");
        setData(data);
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500"></div>
      </div>
    );
  }

  const createHandler = async () => {
    try {
      setLoading(true);
      const response = await createFAQS(formData);
      toast.success("FAQ created successfully!");
      setShowForm(false);
      setSelectedFAQS(response);
      console.log(response);
    } catch (error) {
      console.error("Failed to create FAQ:", error);
      toast.error("Failed to create FAQ");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    if (!selectedFAQS || !selectedFAQS._id) {
      toast.error("Please select a FAQ before updating!");
      return; // ✅ Stops here if no ID
    }

    try {
      setLoading(true);
      const response = await updateFAQS(selectedFAQS._id, formData);
      toast.success("FAQ updated successfully!");
      setShowForm(false);
      setSelectedFAQS(response);
      console.log(response);
    } catch (error) {
      console.error("Failed to update FAQ:", error);
      toast.error("Failed to update FAQ");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async (id) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    try {
      setLoading(true);
      await deleteFAQS(id);
      setData(data.filter((item) => item._id !== id));
      toast.success("FAQ deleted successfully!");
      setShowForm(false);

      setSelectedFAQS(null);
      setFormData({ questions: [{ question: "", answer: "" }] });
    } catch (error) {
      console.error("Failed to delete FAQ:", error);
      toast.error("Failed to delete FAQ");
    } finally {
      setLoading(false);
    }
  };

  // Add new question
  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, { question: "", answer: "" }],
    });
  };

  // Remove question
  const removeQuestion = (index) => {
    const updated = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: updated });
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">FAQs</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({ questions: [{ question: "", answer: "" }] });
            }}
          >
            Create
          </button>
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("update");
              setShowForm(true);
              if (data && data[0]) {
                setSelectedFAQS(data[0]);
                setFormData({ questions: data[0].questions }); // ✅ Load data into form
              }
            }}
          >
            Update
          </button>
          <button
            onClick={() => deleteHandler(selectedFAQS?._id)}
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {/* Questions */}
            {formData.questions.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 mb-5 border p-3 rounded-xl border-gray-600"
              >
                <input
                  type="text"
                  placeholder="Question"
                  value={item.question}
                  onChange={(e) => {
                    const updated = [...formData.questions];
                    updated[index].question = e.target.value;
                    setFormData({ ...formData, questions: updated });
                  }}
                  className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                />
                <textarea
                  placeholder="Answer"
                  value={item.answer}
                  onChange={(e) => {
                    const updated = [...formData.questions];
                    updated[index].answer = e.target.value;
                    setFormData({ ...formData, questions: updated });
                  }}
                  className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                />

                <div className="flex gap-2 mt-2">
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
              <button
                type="button" // ✅ Prevent form auto submission
                onClick={(e) => {
                  e.preventDefault();
                  mode === "create" ? createHandler(e) : updateHandler(e);
                }}
                className="bg-white text-gray-800 font-bold w-32 py-2 px-5 rounded-xl"
              >
                {mode === "create" ? "Create" : "Update"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-500 text-white font-bold w-32 py-2 px-5 rounded-xl"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default FAQsForm;
