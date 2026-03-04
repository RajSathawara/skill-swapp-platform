import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lightbulb, Target, Clock, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { dbHelpers } from "../lib/supabase";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";

const categories = [
  "Web Development",
  "Mobile Development",
  "Design",
  "Marketing",
  "Data Science",
  "Writing",
  "Photography",
  "Music",
  "Languages",
  "Business",
  "Other",
];

const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
const availabilityOptions = [
  "Flexible",
  "Weekdays Only",
  "Weekends Only",
  "Evenings Only",
];

export function PostSkillPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "offer",
    category: "",
    level: "intermediate",
    availability: "flexible",
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.length < 20) {
      newErrors.description = "Description must be at least 20 characters";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the errors below");
      return;
    }

    if (!user) {
      toast.error("Please sign in to post a skill");
      return;
    }

    try {
      setLoading(true);

      const skillData = {
        ...formData,
        user_id: user.id,
        created_at: new Date().toISOString(),
      };

      const { error } = await dbHelpers.createSkill(skillData);
      if (error) throw error;

      toast.success("Skill posted successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Error posting skill:", error);
      toast.error(error.message || "Failed to post skill");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const generateDescription = () => {
    const templates = {
      offer: [
        `I have ${formData.level.toLowerCase()} experience in ${formData.title.toLowerCase()} and would love to share my knowledge. I can help with practical projects, code reviews, and best practices.`,
        `Looking to teach ${formData.title.toLowerCase()} to someone eager to learn. I have hands-on experience and can provide mentorship and guidance.`,
        `Experienced in ${formData.title.toLowerCase()} and passionate about helping others grow. I can offer structured learning sessions and real-world examples.`,
      ],
      request: [
        `I'm eager to learn ${formData.title.toLowerCase()} and looking for someone to guide me through the fundamentals and help me build practical skills.`,
        `Seeking mentorship in ${formData.title.toLowerCase()}. I'm motivated to learn and can dedicate time to structured learning sessions.`,
        `Looking to develop skills in ${formData.title.toLowerCase()}. I learn best through hands-on practice and would appreciate patient guidance.`,
      ],
    };

    const suggestions = templates[formData.type];
    const randomTemplate =
      suggestions[Math.floor(Math.random() * suggestions.length)];
    setFormData((prev) => ({ ...prev, description: randomTemplate }));
  };

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors mr-4"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Post a Skill</h1>
            <p className="text-gray-600 mt-2">
              Share your expertise or find someone to learn from
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-8">
            {/* Skill Type */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2" />
                What type of skill post is this?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.type === "offer"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value="offer"
                    checked={formData.type === "offer"}
                    onChange={(e) => handleInputChange("type", e.target.value)}
                    className="sr-only"
                  />

                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Lightbulb className="w-4 h-4 text-blue-600" />
                      </div>
                      <h3 className="font-medium text-gray-900">
                        I'm offering a skill
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      Share your expertise and teach others
                    </p>
                  </div>
                </label>

                <label
                  className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.type === "request"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value="request"
                    checked={formData.type === "request"}
                    onChange={(e) => handleInputChange("type", e.target.value)}
                    className="sr-only"
                  />

                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <Target className="w-4 h-4 text-green-600" />
                      </div>
                      <h3 className="font-medium text-gray-900">
                        I want to learn a skill
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      Find someone to teach and mentor you
                    </p>
                  </div>
                </label>
              </div>
            </Card>

            {/* Basic Information */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Basic Information
              </h2>
              <div className="space-y-6">
                <Input
                  label="Skill Title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="e.g., React Development, Digital Marketing, Guitar Lessons"
                  error={errors.title}
                  required
                />

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={generateDescription}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Generate suggestion
                    </Button>
                  </div>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    placeholder={`Describe your ${formData.type === "offer" ? "expertise and what you can teach" : "learning goals and what you hope to achieve"}...`}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 ${
                      errors.description ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                  />

                  {errors.description && (
                    <p className="mt-2 text-sm text-red-600">
                      {errors.description}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-gray-500">
                    {formData.description.length}/500 characters
                  </p>
                </div>
              </div>
            </Card>

            {/* Details */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Tag className="w-5 h-5 mr-2" />
                Additional Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      handleInputChange("category", e.target.value)
                    }
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.category ? "border-red-500" : "border-gray-300"
                    }`}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-2 text-sm text-red-600">
                      {errors.category}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {formData.type === "offer" ? "Your Level" : "Desired Level"}
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) => handleInputChange("level", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {levels.map((level) => (
                      <option key={level} value={level.toLowerCase()}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Availability
                  </label>
                  <select
                    value={formData.availability}
                    onChange={(e) =>
                      handleInputChange("availability", e.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {availabilityOptions.map((option) => (
                      <option key={option} value={option.toLowerCase()}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Submit */}
            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Posting..." : "Post Skill"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
