import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Filter,
  TrendingUp,
  Users,
  MessageSquare,
  Star,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { dbHelpers } from "../lib/supabase";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";

export function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [matches, setMatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("recommended");

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load recommended skills (all skills except user's own)
      const { data: skillsData } = await dbHelpers.getSkills();
      if (skillsData) {
        setSkills(skillsData.filter((skill) => skill.user_id !== user?.id));
      }

      // Load user's matches
      const { data: matchesData } = await dbHelpers.getUserMatches(user.id);
      if (matchesData) {
        setMatches(matchesData);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSkills = skills.filter(
    (skill) =>
      skill.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const stats = [
    {
      label: "Active Skills",
      value: skills.length,
      icon: TrendingUp,
      color: "text-blue-600",
    },
    {
      label: "Connections",
      value: matches.length,
      icon: Users,
      color: "text-green-600",
    },
    {
      label: "Active Chats",
      value: matches.filter((m) => m.status === "accepted").length,
      icon: MessageSquare,
      color: "text-purple-600",
    },
    { label: "Reviews", value: 0, icon: Star, color: "text-yellow-600" },
  ];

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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back!</h1>
            <p className="text-gray-600 mt-2">
              Ready to continue your skill exchange journey?
            </p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <Link to="/post-skill">
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Post Skill</span>
              </Button>
            </Link>
            <Link to="/browse-skills">
              <Button variant="outline">Browse All</Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        {stat.label}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value}
                      </p>
                    </div>
                    <Icon className={`w-8 h-8 ${stat.color}`} />
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search skills, technologies, or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-8 max-w-md">
          {[
            { key: "recommended", label: "Recommended" },
            { key: "recent", label: "Recent" },
            { key: "matches", label: "My Matches" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab.key
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === "matches" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card hover className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        match.status === "accepted"
                          ? "bg-green-100 text-green-800"
                          : match.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {match.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(match.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {match.skill_offers.title} ↔ {match.skill_requests.title}
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <strong>Offering:</strong> {match.skill_offers.users.name}
                    </p>
                    <p>
                      <strong>Requesting:</strong>{" "}
                      {match.skill_requests.users.name}
                    </p>
                  </div>
                  {match.status === "accepted" && (
                    <Link to={`/chat/${match.id}`}>
                      <Button size="sm" className="w-full mt-4">
                        Open Chat
                      </Button>
                    </Link>
                  )}
                </Card>
              </motion.div>
            ))}
            {matches.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">
                  No matches yet. Start by posting your skills!
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSkills.slice(0, 12).map((skill, index) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card hover className="p-6">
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
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {skill.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {skill.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        {skill.users.name[0]}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {skill.users.name}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">{skill.level}</span>
                  </div>
                  <Button size="sm" className="w-full mt-4">
                    View Details
                  </Button>
                </Card>
              </motion.div>
            ))}
            {filteredSkills.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">
                  No skills found. Try adjusting your search.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
