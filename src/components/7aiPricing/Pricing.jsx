"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const defaultPricingItem = () => ({
  title: "",
  duration: "",
  text: "",
  price: "",
  takeprice: "",
  btnText: "",
  btnLink: "",
});

export default function Pricing() {
  const { getPricing, createPricing, updatePricing, deletePricing } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    desc: "",
    pricing: [defaultPricingItem()],
  });

  const [mode, setMode] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedPricing, setSelectedPricing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const myRef = useRef(false);
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      const data = await fetchPricingData();
      toast.success("Pricing Data fetched successfully!");
      setData(data);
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

  const fetchPricingData = async () => {
    try {
      setLoading(true);
      const data = await getPricing();
      if (Array.isArray(data) && data.length > 0) {
        setSelectedPricing(data[0]);
      } else {
        setSelectedPricing(null);
      }
      return data;
    } catch (error) {
      console.error("Failed to fetch pricing data:", error);
      toast.error("Failed to fetch pricing data!");
    } finally {
      setLoading(false);
    }
  };

  const openUpdateForm = async () => {
    setMode("update");
    setShowForm(true);

    const item = Array.isArray(data) && data[0] ? data[0] : null;

    if (item) {
      setSelectedPricing(item);
      setFormData({
        desc: item.desc || "",
        pricing:
          Array.isArray(item.pricing) && item.pricing.length > 0
            ? item.pricing
            : [defaultPricingItem()],
      });
    } else {
      // fallback: empty default form
      setSelectedPricing(null);
      setFormData({ desc: "", pricing: [defaultPricingItem()] });
    }
  };

  const openCreateForm = () => {
    setMode("create");
    setShowForm(true);
    setSelectedPricing(null);
    setFormData({ desc: "", pricing: [defaultPricingItem()] });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.pricing || formData.pricing.length === 0) {
      alert("Add at least one pricing item.");
      return;
    }
    const result = await createPricing(formData);
    if (result) {
      setShowForm(false);
      await fetchPricingData();
      toast.success("Pricing created successfully!");
    } else {
      toast.error("Create failed. Check console.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedPricing || !selectedPricing._id) {
      alert("No pricing selected for update.");
      return;
    }
    const result = await updatePricing(selectedPricing._id, formData);
    if (result) {
      setShowForm(false);
      await fetchPricingData();
      setSelectedPricing(result);
      toast.success("Pricing updated successfully!");
    } else {
      toast.error("Update failed. Check console.");
    }
  };

  const handleDelete = async () => {
    // Ask for confirmation FIRST — always!
    if (!confirm("Are you sure you want to delete the pricing data?")) return;

    // ✅ Fetch fresh data to ensure ID is always available before deleting
    const pricingData = await fetchPricingData();
    const itemToDelete =
      Array.isArray(pricingData) && pricingData[0] ? pricingData[0] : null;

    if (!itemToDelete || !itemToDelete._id) {
      alert("No pricing data found to delete!");
      return;
    }

    // ✅ Proceed with delete using detected ID
    const result = await deletePricing(itemToDelete._id);

    if (result) {
      toast.success("Deleted successfully!");
      setSelectedPricing(result);
      setShowForm(false);
      await fetchPricingData(); // Refresh data after delete
    } else {
      toast.error("Delete failed. Check console.");
    }
  };

  const addPricingItem = () => {
    setFormData((prev) => ({
      ...prev,
      pricing: [...(prev.pricing || []), defaultPricingItem()],
    }));
  };

  const removePricingItem = (index) => {
    setFormData((prev) => {
      const updated = [...(prev.pricing || [])].filter((_, i) => i !== index);
      return {
        ...prev,
        pricing: updated.length ? updated : [defaultPricingItem()],
      };
    });
  };

  const updateItemField = (index, key, value) => {
    setFormData((prev) => {
      const updated = [...(prev.pricing || [])];
      if (!updated[index]) updated[index] = defaultPricingItem();
      updated[index] = { ...updated[index], [key]: value };
      return { ...prev, pricing: updated };
    });
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Pricing</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={openCreateForm}
          >
            Create
          </button>
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={openUpdateForm}
          >
            Update
          </button>
          <button
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {/* Description */}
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

            {/* Pricing Items */}
            <div>
              <h1 className="text-white mb-3">Pricing Items</h1>

              {Array.isArray(formData.pricing) &&
              formData.pricing.length > 0 ? (
                formData.pricing.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-2 mb-5 border p-3 rounded-xl border-gray-600"
                  >
                    <input
                      type="text"
                      placeholder="Title"
                      value={item.title || ""}
                      onChange={(e) =>
                        updateItemField(index, "title", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={item.duration || ""}
                      onChange={(e) =>
                        updateItemField(index, "duration", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Text"
                      value={item.text || ""}
                      onChange={(e) =>
                        updateItemField(index, "text", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Price"
                      value={item.price || ""}
                      onChange={(e) =>
                        updateItemField(index, "price", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Take Price"
                      value={item.takeprice || ""}
                      onChange={(e) =>
                        updateItemField(index, "takeprice", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Button Text"
                      value={item.btnText || ""}
                      onChange={(e) =>
                        updateItemField(index, "btnText", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                    <input
                      type="text"
                      placeholder="Button Link"
                      value={item.btnLink || ""}
                      onChange={(e) =>
                        updateItemField(index, "btnLink", e.target.value)
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />

                    <div className="flex gap-2 mt-2">
                      <button
                        type="button"
                        onClick={addPricingItem}
                        className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                      >
                        +
                      </button>
                      {formData.pricing.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePricingItem(index)}
                          className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No pricing items. Add one.</p>
              )}
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
              <button
                type="submit"
                onClick={(e) => {
                  if (mode === "create") {
                    handleCreate(e);
                  } else {
                    handleUpdate(e);
                  }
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
}
