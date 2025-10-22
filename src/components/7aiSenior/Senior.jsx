"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

/* -------------------- Cloudinary Upload Helper -------------------- */
const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = "dcodr4vfd";
  const UPLOAD_PRESET = "7ai-Upload";

  if (!file) throw new Error("No file provided");
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Upload failed");
  return data.secure_url;
};

/* -------------------- SeniorForm Component -------------------- */
const SeniorForm = () => {
  const { createSenior, updateSenior, deleteSenior, getSenior } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    senior: [
      {
        img: "",
        name: "",
        position: "",
        desc: "",
        social: [{ icons: "", link: "" }], // icons = image URL
      },
    ],
  });

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(""); // "create" | "update"
  const [showForm, setShowForm] = useState(false);
  const [serverData, setServerData] = useState([]); // raw from backend
  const myRef = useRef(false);

  /* -------------------- load once -------------------- */
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getSenior();
        setServerData(res || []);
        if (res && res[0]) {
          const item = res[0];
          // normalize structure to match formData
          setFormData({
            senior:
              Array.isArray(item.senior) && item.senior.length
                ? item.senior.map((s) => ({
                    img: s?.img || "",
                    name: s?.name || "",
                    position: s?.position || "",
                    desc: s?.desc || "",
                    social:
                      Array.isArray(s?.social) && s.social.length
                        ? s.social.map((so) => ({
                            icons: so?.icons || "",
                            link: so?.link || "",
                          }))
                        : [{ icons: "", link: "" }],
                  }))
                : [
                    {
                      img: "",
                      name: "",
                      position: "",
                      desc: "",
                      social: [{ icons: "", link: "" }],
                    },
                  ],
            _id: item._id,
          });
        }
        toast.success("Senior data fetched successfully!");
      } catch (err) {
        console.error("getSenior error:", err);
        toast.error("Failed to fetch senior data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------- reload helper -------------------- */
  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getSenior();
      setServerData(res || []);
      if (res && res[0]) {
        const item = res[0];
        setFormData({
          senior:
            Array.isArray(item.senior) && item.senior.length
              ? item.senior.map((s) => ({
                  img: s?.img || "",
                  name: s?.name || "",
                  position: s?.position || "",
                  desc: s?.desc || "",
                  social:
                    Array.isArray(s?.social) && s.social.length
                      ? s.social.map((so) => ({
                          icons: so?.icons || "",
                          link: so?.link || "",
                        }))
                      : [{ icons: "", link: "" }],
                }))
              : [
                  {
                    img: "",
                    name: "",
                    position: "",
                    desc: "",
                    social: [{ icons: "", link: "" }],
                  },
                ],
          _id: item._id,
        });
      } else {
        setFormData({
          senior: [
            {
              img: "",
              name: "",
              position: "",
              desc: "",
              social: [{ icons: "", link: "" }],
            },
          ],
        });
      }
    } catch (err) {
      console.error("reload getSenior error:", err);
      toast.error("Failed to reload senior data");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- Upload helpers -------------------- */
  // Upload senior image for seniorIndex
  const handleSeniorImageUpload = async (file, seniorIndex) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => {
        const seniors = Array.isArray(prev.senior) ? [...prev.senior] : [];
        while (seniors.length <= seniorIndex)
          seniors.push({
            img: "",
            name: "",
            position: "",
            desc: "",
            social: [{ icons: "", link: "" }],
          });
        seniors[seniorIndex] = { ...seniors[seniorIndex], img: url };
        return { ...prev, senior: seniors };
      });
      toast.success("Senior image uploaded and URL set.");
    } catch (err) {
      console.error("Senior image upload error:", err);
      toast.error("Senior image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // Upload social icon image for seniorIndex and socialIndex
  const handleSocialIconUpload = async (file, seniorIndex, socialIndex) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => {
        const seniors = Array.isArray(prev.senior) ? [...prev.senior] : [];
        while (seniors.length <= seniorIndex)
          seniors.push({
            img: "",
            name: "",
            position: "",
            desc: "",
            social: [{ icons: "", link: "" }],
          });
        const socials = Array.isArray(seniors[seniorIndex].social)
          ? [...seniors[seniorIndex].social]
          : [];
        while (socials.length <= socialIndex)
          socials.push({ icons: "", link: "" });
        socials[socialIndex] = { ...socials[socialIndex], icons: url };
        seniors[seniorIndex] = { ...seniors[seniorIndex], social: socials };
        return { ...prev, senior: seniors };
      });
      toast.success("Social icon uploaded and URL set.");
    } catch (err) {
      console.error("Social icon upload error:", err);
      toast.error("Social icon upload failed.");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- CRUD handlers -------------------- */
  const createHandler = async () => {
    setLoading(true);
    try {
      await createSenior(formData);
      toast.success("Senior created successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("createSenior error:", err);
      toast.error("Failed to create senior");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    const id = formData?._id || (serverData && serverData[0]?._id);
    if (!id) {
      toast.error("No Senior ID available for update!");
      return;
    }
    setLoading(true);
    try {
      // expected signature: updateSenior(id, data)
      await updateSenior(id, formData);
      toast.success("Senior updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updateSenior error:", err);
      toast.error("Failed to update senior");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    const id = (serverData && serverData[0]?._id) || formData?._id;
    if (!id) {
      toast.error("No Senior ID available to delete!");
      return;
    }
    if (!confirm("Are you sure you want to delete this senior entry?")) return;
    setLoading(true);
    try {
      await deleteSenior(id);
      toast.success("Senior deleted successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("deleteSenior error:", err);
      toast.error("Failed to delete senior");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- array helpers -------------------- */
  const addSenior = () => {
    setFormData((prev) => ({
      ...prev,
      senior: [
        ...(Array.isArray(prev.senior) ? prev.senior : []),
        {
          img: "",
          name: "",
          position: "",
          desc: "",
          social: [{ icons: "", link: "" }],
        },
      ],
    }));
  };

  const removeSenior = (index) => {
    setFormData((prev) => {
      const arr = (prev.senior || []).filter((_, i) => i !== index);
      return {
        ...prev,
        senior: arr.length
          ? arr
          : [
              {
                img: "",
                name: "",
                position: "",
                desc: "",
                social: [{ icons: "", link: "" }],
              },
            ],
      };
    });
  };

  const addSocial = (seniorIndex) => {
    setFormData((prev) => {
      const seniors = [...(prev.senior || [])];
      seniors[seniorIndex].social = seniors[seniorIndex].social || [];
      seniors[seniorIndex].social.push({ icons: "", link: "" });
      return { ...prev, senior: seniors };
    });
  };

  const removeSocial = (seniorIndex, socialIndex) => {
    setFormData((prev) => {
      const seniors = [...(prev.senior || [])];
      const socials = (seniors[seniorIndex].social || []).filter(
        (_, i) => i !== socialIndex
      );
      seniors[seniorIndex].social = socials.length
        ? socials
        : [{ icons: "", link: "" }];
      return { ...prev, senior: seniors };
    });
  };

  /* -------------------- Loading overlay -------------------- */
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500" />
      </div>
    );
  }

  /* -------------------- Render -------------------- */
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Senior</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setFormData({
                senior: [
                  {
                    img: "",
                    name: "",
                    position: "",
                    desc: "",
                    social: [{ icons: "", link: "" }],
                  },
                ],
              });
              setShowForm(true);
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              // ensure we have server data
              if (!serverData || !serverData[0]) {
                await reloadData();
                if (!serverData || !serverData[0]) {
                  toast.error("No senior data!");
                  return;
                }
              }
              const item = serverData[0];
              setMode("update");
              setFormData({
                senior:
                  Array.isArray(item.senior) && item.senior.length
                    ? item.senior.map((s) => ({
                        img: s?.img || "",
                        name: s?.name || "",
                        position: s?.position || "",
                        desc: s?.desc || "",
                        social:
                          Array.isArray(s?.social) && s.social.length
                            ? s.social.map((so) => ({
                                icons: so?.icons || "",
                                link: so?.link || "",
                              }))
                            : [{ icons: "", link: "" }],
                      }))
                    : [
                        {
                          img: "",
                          name: "",
                          position: "",
                          desc: "",
                          social: [{ icons: "", link: "" }],
                        },
                      ],
                _id: item._id,
              });
              setShowForm(true);
            }}
          >
            Update
          </button>

          <button
            onClick={deleteHandler}
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl"
          >
            {formData.senior.map((seniorItem, sIndex) => (
              <div key={sIndex} className="border-b border-gray-600 pb-4 mb-4">
                {/* Senior Image */}
                <div className="flex flex-col gap-2 mb-2">
                  <label className="text-white font-medium">Image</label>
                  <div className="flex gap-3 items-center">
                    <label className="inline-block">
                      <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        Upload Image
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleSeniorImageUpload(e.target.files?.[0], sIndex)
                        }
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Image URL will appear here..."
                      value={seniorItem.img || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const arr = [...(prev.senior || [])];
                          arr[sIndex] = { ...(arr[sIndex] || {}), img: val };
                          return { ...prev, senior: arr };
                        });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {seniorItem.img ? (
                    <img
                      src={seniorItem.img}
                      alt={`senior-${sIndex}`}
                      className="w-40 h-40 object-cover border rounded mt-2"
                    />
                  ) : (
                    <div className="text-gray-300 mt-1">No preview</div>
                  )}
                </div>

                {/* Name */}
                <div className="flex flex-col gap-2 mb-2">
                  <label className="text-white font-medium">Name</label>
                  <input
                    type="text"
                    placeholder="Name"
                    value={seniorItem.name || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.senior || [])];
                        arr[sIndex] = { ...(arr[sIndex] || {}), name: val };
                        return { ...prev, senior: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Position */}
                <div className="flex flex-col gap-2 mb-2">
                  <label className="text-white font-medium">Position</label>
                  <input
                    type="text"
                    placeholder="Position"
                    value={seniorItem.position || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.senior || [])];
                        arr[sIndex] = { ...(arr[sIndex] || {}), position: val };
                        return { ...prev, senior: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2 mb-2">
                  <label className="text-white font-medium">Description</label>
                  <textarea
                    placeholder="Description"
                    value={seniorItem.desc || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.senior || [])];
                        arr[sIndex] = { ...(arr[sIndex] || {}), desc: val };
                        return { ...prev, senior: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Social icons */}
                <div className="mt-3">
                  <label className="text-white font-medium mb-2 block">
                    Social Icons
                  </label>

                  {(seniorItem.social || []).map((socialItem, iIndex) => (
                    <div
                      key={iIndex}
                      className="mb-3 p-3 border rounded-lg border-gray-700"
                    >
                      <div className="flex gap-2 items-center mb-2">
                        <label className="inline-block">
                          <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                            Upload Icon
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleSocialIconUpload(
                                e.target.files?.[0],
                                sIndex,
                                iIndex
                              )
                            }
                          />
                        </label>

                        <input
                          type="text"
                          placeholder="Icon image URL"
                          value={socialItem.icons || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => {
                              const arr = [...(prev.senior || [])];
                              const socials = [...(arr[sIndex].social || [])];
                              socials[iIndex] = {
                                ...(socials[iIndex] || {}),
                                icons: val,
                              };
                              arr[sIndex] = {
                                ...(arr[sIndex] || {}),
                                social: socials,
                              };
                              return { ...prev, senior: arr };
                            });
                          }}
                          className="flex-1 p-2 border border-gray-300 rounded-lg"
                        />
                      </div>

                      {socialItem.icons ? (
                        <img
                          src={socialItem.icons}
                          alt={`social-${sIndex}-${iIndex}`}
                          className="w-16 h-16 object-cover border rounded mt-2"
                        />
                      ) : (
                        <div className="text-gray-300 mt-1">No preview</div>
                      )}

                      <input
                        type="text"
                        placeholder="Social Link (https://...)"
                        value={socialItem.link || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => {
                            const arr = [...(prev.senior || [])];
                            const socials = [...(arr[sIndex].social || [])];
                            socials[iIndex] = {
                              ...(socials[iIndex] || {}),
                              link: val,
                            };
                            arr[sIndex] = {
                              ...(arr[sIndex] || {}),
                              social: socials,
                            };
                            return { ...prev, senior: arr };
                          });
                        }}
                        className="w-full rounded-2xl border py-2 px-3 border-gray-600 mt-2"
                      />

                      <div className="flex gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => addSocial(sIndex)}
                          className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                        >
                          +
                        </button>
                        {(seniorItem.social || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSocial(sIndex, iIndex)}
                            className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Remove Senior */}
                <div className="mt-2">
                  {(formData.senior || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSenior(sIndex)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Add Senior */}
            <div>
              <button
                type="button"
                onClick={addSenior}
                className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
              >
                + Add Senior
              </button>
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

export default SeniorForm;
