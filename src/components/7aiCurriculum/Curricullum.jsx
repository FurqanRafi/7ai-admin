"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const CurricullumForm = () => {
  const {
    createCurricullum,
    updateCurricullum,
    deleteCurricullum,
    getCurricullum,
  } = useContext(AppContext);

  const [formData, setFormData] = useState({
    icon: [{ icons: "", title: "" }],
    paragraph1: "",
    paragraph2: "",
    questions: [{ question: "", answer: "" }],
  });

  const [mode, setMode] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedCurricullum, setSelectedCurricullum] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const myRef = useRef(false);

  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getCurricullum();
        setData(res || []);
        toast.success("Curriculum data fetched successfully!");
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getCurricullum();
      setData(res || []);
    } catch (error) {
      toast.error("Failed to reload data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500"></div>
      </div>
    );
  }

  const createHandler = async () => {
    try {
      const response = await createCurricullum(formData);
      if (response && (response._id || response.success)) {
        toast.success("Curriculum created successfully!");
        setShowForm(false);
        setFormData({
          icon: [{ icons: "", title: "" }],
          paragraph1: "",
          paragraph2: "",
          questions: [{ question: "", answer: "" }],
        });
        reloadData();
      } else {
        toast.error("Failed to create curriculum!");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while creating!");
    }
  };

  const updateHandler = async () => {
    if (!selectedCurricullum?._id)
      return toast.error("No curriculum selected!");
    try {
      const response = await updateCurricullum(
        formData,
        selectedCurricullum._id
      );
      if (response && (response._id || response.success)) {
        toast.success("Curriculum updated successfully!");
        setShowForm(false);
        setSelectedCurricullum(null);
        reloadData();
      } else {
        toast.error("Failed to update curriculum!");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while updating!");
    }
  };

  const deleteHandler = async () => {
    if (!selectedCurricullum?._id)
      return toast.error("No curriculum selected!");
    if (!confirm("Are you sure you want to delete this curriculum?")) return;
    try {
      await deleteCurricullum(selectedCurricullum._id);
      toast.success("Curriculum deleted successfully!");
      setShowForm(false);
      setSelectedCurricullum(null);
      reloadData();
    } catch (error) {
      toast.error("Failed to delete curriculum");
      console.error(error);
    }
  };

  const addIcon = () => {
    setFormData({
      ...formData,
      icon: [...formData.icon, { icons: "", title: "" }],
    });
  };

  const removeIcon = (index) => {
    const updated = formData.icon.filter((_, i) => i !== index);
    setFormData({ ...formData, icon: updated });
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, { question: "", answer: "" }],
    });
  };

  const removeQuestion = (index) => {
    const updated = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: updated });
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Curricullum</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setSelectedCurricullum(null);
              setFormData({
                icon: [{ icons: "", title: "" }],
                paragraph1: "",
                paragraph2: "",
                questions: [{ question: "", answer: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              if (!data || !data[0]) return toast.error("No curriculum data!");
              setMode("update");
              setShowForm(true);
              const selected = data[0]; // select first item
              setSelectedCurricullum(selected);
              setFormData({
                icon: selected.icon || [{ icons: "", title: "" }],
                paragraph1: selected.paragraph1 || "",
                paragraph2: selected.paragraph2 || "",
                questions: selected.questions || [{ question: "", answer: "" }],
              });
            }}
          >
            Update
          </button>

          <button
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
            onClick={deleteHandler}
          >
            Delete
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            <div>
              <h1 className="text-white mb-3">Icons</h1>
              {formData.icon.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Icon"
                    value={item.icons}
                    onChange={(e) => {
                      const updated = [...formData.icon];
                      updated[index].icons = e.target.value;
                      setFormData({ ...formData, icon: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...formData.icon];
                      updated[index].title = e.target.value;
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
              <h1 className="text-white">Paragraph 1</h1>
              <textarea
                placeholder="Paragraph 1"
                value={formData.paragraph1}
                onChange={(e) =>
                  setFormData({ ...formData, paragraph1: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-white">Paragraph 2</h1>
              <textarea
                placeholder="Paragraph 2"
                value={formData.paragraph2}
                onChange={(e) =>
                  setFormData({ ...formData, paragraph2: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div>
              <h1 className="text-white mb-3">Questions</h1>
              {formData.questions.map((q, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Question"
                    value={q.question}
                    onChange={(e) => {
                      const updated = [...formData.questions];
                      updated[index].question = e.target.value;
                      setFormData({ ...formData, questions: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Answer"
                    value={q.answer}
                    onChange={(e) => {
                      const updated = [...formData.questions];
                      updated[index].answer = e.target.value;
                      setFormData({ ...formData, questions: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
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
              ))}
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={mode === "create" ? createHandler : updateHandler}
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

export default CurricullumForm;
