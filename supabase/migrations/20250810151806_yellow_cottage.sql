/*
  # Create Skill-Swaap Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key, references auth.users)
      - `name` (text)
      - `email` (text, unique)
      - `bio` (text)
      - `skills_offered` (text array)
      - `skills_wanted` (text array) 
      - `availability` (text)
      - `profile_img` (text, nullable)
      - `created_at` (timestamp)

    - `skills`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `type` (text, 'offer' or 'request')
      - `title` (text)
      - `description` (text)
      - `category` (text)
      - `level` (text)
      - `availability` (text)
      - `created_at` (timestamp)

    - `matches`
      - `id` (uuid, primary key)
      - `skill_offer_id` (uuid, foreign key to skills)
      - `skill_request_id` (uuid, foreign key to skills)
      - `status` (text, 'pending', 'accepted', 'completed', 'rejected')
      - `created_at` (timestamp)

    - `messages`
      - `id` (uuid, primary key)
      - `match_id` (uuid, foreign key to matches)
      - `sender_id` (uuid, foreign key to users)
      - `message` (text)
      - `created_at` (timestamp)

    - `tasks`
      - `id` (uuid, primary key)
      - `match_id` (uuid, foreign key to matches)
      - `title` (text)
      - `description` (text)
      - `assigned_to` (uuid, foreign key to users)
      - `status` (text, 'pending', 'in_progress', 'completed')
      - `created_at` (timestamp)

    - `reviews`
      - `id` (uuid, primary key)
      - `match_id` (uuid, foreign key to matches)
      - `reviewer_id` (uuid, foreign key to users)
      - `reviewed_user_id` (uuid, foreign key to users)
      - `rating` (integer, 1-5)
      - `comment` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for public read access where appropriate
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  bio text DEFAULT '',
  skills_offered text[] DEFAULT '{}',
  skills_wanted text[] DEFAULT '{}',
  availability text DEFAULT 'flexible',
  profile_img text,
  created_at timestamptz DEFAULT now()
);

-- Skills table  
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  type text CHECK (type IN ('offer', 'request')) NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  level text DEFAULT 'intermediate',
  availability text DEFAULT 'flexible',
  created_at timestamptz DEFAULT now()
);

-- Matches table
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_offer_id uuid REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  skill_request_id uuid REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  status text CHECK (status IN ('pending', 'accepted', 'completed', 'rejected')) DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  assigned_to uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  status text CHECK (status IN ('pending', 'in_progress', 'completed')) DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  reviewer_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  reviewed_user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own data"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can read public profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);

-- Skills policies
CREATE POLICY "Users can read all skills"
  ON skills
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own skills"
  ON skills
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skills"
  ON skills
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own skills"
  ON skills
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Matches policies
CREATE POLICY "Users can read relevant matches"
  ON matches
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id = skill_offer_id
      UNION
      SELECT user_id FROM skills WHERE id = skill_request_id
    )
  );

CREATE POLICY "Users can create matches"
  ON matches
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id = skill_offer_id
      UNION
      SELECT user_id FROM skills WHERE id = skill_request_id
    )
  );

CREATE POLICY "Users can update relevant matches"
  ON matches
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id = skill_offer_id
      UNION
      SELECT user_id FROM skills WHERE id = skill_request_id
    )
  );

-- Messages policies
CREATE POLICY "Users can read match messages"
  ON messages
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id IN (
        SELECT skill_offer_id FROM matches WHERE id = match_id
        UNION
        SELECT skill_request_id FROM matches WHERE id = match_id
      )
    )
  );

CREATE POLICY "Users can send messages"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id IN (
        SELECT skill_offer_id FROM matches WHERE id = match_id
        UNION
        SELECT skill_request_id FROM matches WHERE id = match_id
      )
    )
  );

-- Tasks policies
CREATE POLICY "Users can read match tasks"
  ON tasks
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id IN (
        SELECT skill_offer_id FROM matches WHERE id = match_id
        UNION
        SELECT skill_request_id FROM matches WHERE id = match_id
      )
    )
  );

CREATE POLICY "Users can create match tasks"
  ON tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id IN (
        SELECT skill_offer_id FROM matches WHERE id = match_id
        UNION
        SELECT skill_request_id FROM matches WHERE id = match_id
      )
    )
  );

CREATE POLICY "Users can update match tasks"
  ON tasks
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM skills WHERE id IN (
        SELECT skill_offer_id FROM matches WHERE id = match_id
        UNION
        SELECT skill_request_id FROM matches WHERE id = match_id
      )
    )
  );

-- Reviews policies
CREATE POLICY "Users can read all reviews"
  ON reviews
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create reviews for completed matches"
  ON reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reviewer_id AND
    EXISTS (
      SELECT 1 FROM matches 
      WHERE id = match_id 
      AND status = 'completed'
      AND auth.uid() IN (
        SELECT user_id FROM skills WHERE id = skill_offer_id
        UNION
        SELECT user_id FROM skills WHERE id = skill_request_id
      )
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_skills_user_id ON skills(user_id);
CREATE INDEX IF NOT EXISTS idx_skills_type ON skills(type);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_tasks_match_id ON tasks(match_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_user_id ON reviews(reviewed_user_id);