"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const CertificationForm = () => {
  const {
    createCertificate,
    updateCertificate,
    deleteCertificate,
    getCertificate,
  } = useContext(AppContext);

  const [formData, setFormData] = useState({
    paragraph: "",
    img: null,
    certificate: [{ img: null, title: "", desc: "" }],
  });

  const [mode, setMode] = useState(""); // create or update
  const [showForm, setShowForm] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const myRef = useRef(false);

  // Fetch certificate data once
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getCertificate();
        toast.success("CERTIFICATE Data fetched successfully!");
        setData(res);
      } catch (error) {
        toast.error("Failed to fetch CERTIFICATE data");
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

  // Create certificate
  const createHandler = async () => {
    if (!formData.paragraph) return toast.error("Paragraph is required!");
    await createCertificate(formData);
    toast.success("Certificate Created successfully!");
    setShowForm(false);
  };

  // Update certificate
  const updateHandler = async (id) => {
    if (!id) return toast.error("No ID found for update!");
    await updateCertificate(id, formData);
    toast.success("Certificate Updated successfully!");
    setShowForm(false);
  };

  // Delete certificate
  const deleteHandler = async (id) => {
    if (!id) return toast.error("No ID found for Certificate deletion!");
    if (!confirm("Are you sure you want to delete this Certificate?")) return;
    await deleteCertificate(id);
    toast.success("Certificate Deleted successfully!");
    setShowForm(false);
    setSelectedCertificate(null);
  };

  // Add a certificate row
  const addCertificate = () => {
    setFormData({
      ...formData,
      certificate: [
        ...formData.certificate,
        { img: null, title: "", desc: "" },
      ],
    });
  };

  // Remove a certificate row
  const removeCertificate = (index) => {
    const updated = formData.certificate.filter((_, i) => i !== index);
    setFormData({ ...formData, certificate: updated });
  };

  // Load data into form for update
  const handleLoadUpdate = () => {
    if (!data) return toast.error("No CERTIFICATE data found!");
    const firstCertificate = Array.isArray(data) ? data[0] : data;

    setSelectedCertificate(firstCertificate);
    setFormData({
      paragraph: firstCertificate.paragraph || "",
      img: null, // do not prefill file inputs
      certificate:
        firstCertificate.certificate?.length > 0
          ? firstCertificate.certificate.map((c) => ({
              img: null,
              title: c.title || "",
              desc: c.desc || "",
            }))
          : [{ img: null, title: "", desc: "" }],
    });
    setMode("update");
    setShowForm(true);
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Certification</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setSelectedCertificate(null);
              setFormData({
                paragraph: "",
                img: null,
                certificate: [{ img: null, title: "", desc: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={handleLoadUpdate}
          >
            Update
          </button>

          <button
            onClick={() => {
              if (!selectedCertificate?._id)
                return toast.error("Please load Update first!");
              deleteHandler(selectedCertificate._id);
            }}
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
            {/* Paragraph */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Paragraph</h1>
              <textarea
                placeholder="Paragraph"
                value={formData.paragraph}
                onChange={(e) =>
                  setFormData({ ...formData, paragraph: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Main Image */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Main Image</h1>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFormData({ ...formData, img: e.target.files[0] })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Certificates */}
            <div>
              <h1 className="text-white mb-3">Certificates</h1>
              {formData.certificate.map((cert, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <div className="flex flex-col gap-3">
                    <h1>Image{index + 1}</h1>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const updated = [...formData.certificate];
                        updated[index].img = e.target.files[0];
                        setFormData({ ...formData, certificate: updated });
                      }}
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <h1>Title{index + 1}</h1>
                    <input
                      type="text"
                      placeholder="Title"
                      value={cert.title}
                      onChange={(e) => {
                        const updated = [...formData.certificate];
                        updated[index].title = e.target.value;
                        setFormData({ ...formData, certificate: updated });
                      }}
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <h1>Description{index + 1}</h1>
                    <input
                      type="text"
                      placeholder="Description"
                      name="Description"
                      value={cert.desc}
                      onChange={(e) => {
                        const updated = [...formData.certificate];
                        updated[index].desc = e.target.value;
                        setFormData({ ...formData, certificate: updated });
                      }}
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addCertificate}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>

                  {formData.certificate.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCertificate(index)}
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
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  mode === "create"
                    ? createHandler()
                    : updateHandler(selectedCertificate?._id);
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

export default CertificationForm;
