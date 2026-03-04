import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Clock,
  Star,
  MessageCircle,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { dbHelpers } from "../lib/supabase";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import toast from "react-hot-toast";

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

export function BrowseSkillsPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [filteredSkills, setFilteredSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    filterSkills();
  }, [skills, searchTerm, selectedCategory, selectedLevel, selectedType]);

  const loadSkills = async () => {
    try {
      setLoading(true);
      const { data, error } = await dbHelpers.getSkills();
      if (error) throw error;
      // Filter out current user's skills
      const otherUsersSkills =
        data?.filter((skill) => skill.user_id !== user?.id) || [];
      setSkills(otherUsersSkills);
    } catch (error) {
      console.error("Error loading skills:", error);
      toast.error("Failed to load skills");
    } finally {
      setLoading(false);
    }
  };

  const filterSkills = () => {
    let filtered = skills;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (skill) =>
          skill.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          skill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          skill.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          skill.users.name.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(
        (skill) => skill.category === selectedCategory,
      );
    }

    // Level filter
    if (selectedLevel) {
      filtered = filtered.filter((skill) => skill.level === selectedLevel);
    }

    // Type filter
    if (selectedType !== "all") {
      filtered = filtered.filter((skill) => skill.type === selectedType);
    }

    setFilteredSkills(filtered);
  };

  const handleConnect = async (skill) => {
    if (!user) {
      toast.error("Please sign in to connect with other users");
      return;
    }

    try {
      // Find a matching skill from current user
      const { data: userSkills } = await dbHelpers.getUserSkills(user.id);
      const matchingSkill = userSkills?.find(
        (userSkill) =>
          userSkill.type !== skill.type &&
          (userSkill.category === skill.category ||
            userSkill.title.toLowerCase().includes(skill.title.toLowerCase()) ||
            skill.title.toLowerCase().includes(userSkill.title.toLowerCase())),
      );

      if (!matchingSkill) {
        toast.error(
          "You need a complementary skill to connect. Post a skill first!",
        );
        return;
      }

      // Create match
      const matchData = {
        skill_offer_id: skill.type === "offer" ? skill.id : matchingSkill.id,
        skill_request_id:
          skill.type === "request" ? skill.id : matchingSkill.id,
        status: "pending",
      };

      const { error } = await dbHelpers.createMatch(matchData);
      if (error) throw error;

      toast.success("Connection request sent!");
      setSelectedSkill(skill);
      setShowContactModal(true);
    } catch (error) {
      console.error("Error creating match:", error);
      toast.error(error.message || "Failed to connect");
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedLevel("");
    setSelectedType("all");
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Browse Skills
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover amazing skills from our community and find your perfect
            learning partner.
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search skills, technologies, or people..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
              />
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-gray-200"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Types</option>
                    <option value="offer">Skills Offered</option>
                    <option value="request">Skills Wanted</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Level
                  </label>
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Levels</option>
                    {levels.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            {filteredSkills.length} skill
            {filteredSkills.length !== 1 ? "s" : ""} found
          </p>
          <Link to="/post-skill">
            <Button className="flex items-center space-x-2">
              <span>Post Your Skill</span>
            </Button>
          </Link>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill, index) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card hover className="p-6 h-full flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      skill.type === "offer"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {skill.type === "offer" ? "Offering" : "Seeking"}
                  </span>
                  <span className="text-xs text-gray-500">
                    {skill.category}
                  </span>
                </div>

                {/* Content */}
                <h3 className="font-semibold text-gray-900 mb-2">
                  {skill.title}
                </h3>
                <p className="text-sm text-gray-600 mb-4 flex-1 line-clamp-3">
                  {skill.description}
                </p>

                {/* Meta Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-xs text-gray-500">
                    <Star className="w-3 h-3 mr-1" />
                    <span>{skill.level}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>{skill.availability}</span>
                  </div>
                </div>

                {/* User Info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {skill.users.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {skill.users.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(skill.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <Button
                  onClick={() => handleConnect(skill)}
                  className="w-full flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Connect</span>
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredSkills.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No skills found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or post your own skill to get
              started.
            </p>
            <Link to="/post-skill">
              <Button>Post Your First Skill</Button>
            </Link>
          </div>
        )}

        {/* Contact Modal */}
        <Modal
          isOpen={showContactModal}
          onClose={() => setShowContactModal(false)}
          title="Connection Request Sent!"
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Great! Your request has been sent.
            </h3>
            <p className="text-gray-600 mb-6">
              {selectedSkill?.users.name} will be notified about your connection
              request. You'll receive a notification when they respond.
            </p>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowContactModal(false)}
                className="flex-1"
              >
                Continue Browsing
              </Button>
              <Link to="/dashboard" className="flex-1">
                <Button className="w-full">View Dashboard</Button>
              </Link>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
