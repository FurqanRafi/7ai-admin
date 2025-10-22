"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const QuestionForm = () => {
  const { getQuestion, createQuestion, updateQuestion, deleteQuestion } =
    useContext(AppContext);
  const [formData, setFormData] = useState({
    title: "",
    img: null,
    desc: "",
    icon: [{ icons: null, text: "" }],
    btntext: "",
    btnLinks: "",
  });

  const [mode, setMode] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [questionData, setQuestionData] = useState([]);
  const [loading, setLoading] = useState(false);

  const myRef = useRef(false);

  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const data = await getQuestion();
        toast.success("Question `Data fetched successfully!");
        setQuestionData(data);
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
      const response = await createQuestion(formData);
      toast.success("Question created successfully!");
      setShowForm(false);
      setQuestionData((prev) => [...prev, response]);

      console.log(response);
    } catch (error) {
      console.error("Failed to create question:", error);
      toast.error("Failed to create question");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    if (!questionData || !questionData._id) {
      toast.error("Please select a question before updating!");
      return;
    }

    try {
      setLoading(true);
      const response = await updateQuestion(questionData._id, formData);
      toast.success("Question updated successfully!");
      setShowForm(false);
      setQuestionData((prev) => [...prev, response]);
      console.log(response);
    } catch (error) {
      console.error("Failed to update question:", error);
      toast.error("Failed to update question");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    if (!Array.isArray(questionData) || questionData.length === 0) {
      toast.error("No question available to delete!");
      return;
    }

    const deleteId = questionData[0]._id;

    try {
      setLoading(true);
      await deleteQuestion(deleteId);

      setQuestionData((prev) => prev.filter((item) => item._id !== deleteId));

      toast.success("Question deleted successfully!");
      setShowForm(false);

      setFormData({
        title: "",
        img: null,
        desc: "",
        icon: [{ icons: null, text: "" }],
        btntext: "",
        btnLinks: "",
      });
    } catch (error) {
      console.error("Failed to delete question:", error);
      toast.error("Failed to delete question");
    } finally {
      setLoading(false);
    }
  };

  const addIcon = () => {
    setFormData({
      ...formData,
      icon: [...formData.icon, { icons: null, text: "" }],
    });
  };

  const removeIcon = (index) => {
    const updated = formData.icon.filter((_, i) => i !== index);
    setFormData({ ...formData, icon: updated });
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Question</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                title: "",
                img: null,
                desc: "",
                icon: [{ icons: null, text: "" }],
                btntext: "",
                btnLinks: "",
              });
            }}
          >
            Create
          </button>
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("update");
              setShowForm(true);
              if (questionData && questionData[0]) {
                setFormData(questionData[0]);
              }
            }}
          >
            Update
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              deleteHandler();
            }}
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
          >
            Delete
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Title</h1>
              <input
                type="text"
                placeholder="Question Title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-white">Image</h1>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFormData({ ...formData, img: e.target.files[0] })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-white">Description</h1>
              <textarea
                placeholder="Description"
                value={formData.desc}
                onChange={(e) =>
                  setFormData({ ...formData, desc: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div>
              <h1 className="text-white mb-3">Icons</h1>
              {formData.icon.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const updated = [...formData.icon];
                      updated[index].icons = e.target.files[0];
                      setFormData({ ...formData, icon: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Icon Text"
                    value={item.text}
                    onChange={(e) => {
                      const updated = [...formData.icon];
                      updated[index].text = e.target.value;
                      setFormData({ ...formData, icon: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={addIcon}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.icon.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeIcon(index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-white">Button</h1>
              <input
                type="text"
                placeholder="Button Text"
                value={formData.btntext}
                onChange={(e) =>
                  setFormData({ ...formData, btntext: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
              <input
                type="text"
                placeholder="Button Link"
                value={formData.btnLinks}
                onChange={(e) =>
                  setFormData({ ...formData, btnLinks: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div className="flex gap-3 mt-5">
              <button
                type="submit"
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

export default QuestionForm;
