CREATE TABLE IF NOT EXISTS Users (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, Name TEXT NOT NULL, Email TEXT NOT NULL UNIQUE COLLATE NOCASE, PasswordHash TEXT NOT NULL,
  Role TEXT NOT NULL CHECK (Role IN ('buyer','seller','admin')), Age INTEGER, City TEXT, Phone TEXT, About TEXT,
  BudgetMin INTEGER, BudgetMax INTEGER, AgencyName TEXT, ExperienceYears INTEGER, IsActive INTEGER NOT NULL DEFAULT 1,
  CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), LastLoginAt TEXT);
CREATE TABLE IF NOT EXISTS Admin (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, UserId INTEGER NOT NULL UNIQUE REFERENCES Users(Id) ON DELETE CASCADE,
  AdminLevel TEXT NOT NULL DEFAULT 'super', CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS Properties (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, OwnerId INTEGER NOT NULL REFERENCES Users(Id) ON DELETE CASCADE, Title TEXT NOT NULL,
  Type TEXT NOT NULL CHECK (Type IN ('house','apartment','shop','plot')), Mode TEXT NOT NULL CHECK (Mode IN ('sale','rent')),
  Price INTEGER NOT NULL CHECK (Price > 0), Negotiable INTEGER, Months INTEGER, City TEXT NOT NULL, Locality TEXT, AreaSize TEXT,
  Beds INTEGER, Baths INTEGER, Description TEXT, LongDescription TEXT,
  ApprovalStatus TEXT NOT NULL DEFAULT 'approved' CHECK (ApprovalStatus IN ('approved','pending','rejected')),
  Features TEXT, Images TEXT, CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS Meetings (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, PropertyId INTEGER NOT NULL REFERENCES Properties(Id) ON DELETE CASCADE,
  BuyerId INTEGER NOT NULL REFERENCES Users(Id), SellerId INTEGER NOT NULL REFERENCES Users(Id), MeetingDate TEXT NOT NULL,
  MeetingTime TEXT NOT NULL, Note TEXT, Months INTEGER,
  Status TEXT NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending','confirmed','declined','completed','cancelled')),
  CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS Deals (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, PropertyId INTEGER NOT NULL REFERENCES Properties(Id) ON DELETE CASCADE,
  BuyerId INTEGER NOT NULL REFERENCES Users(Id), SellerId INTEGER NOT NULL REFERENCES Users(Id), OfferedPrice INTEGER NOT NULL,
  Stage TEXT NOT NULL DEFAULT 'inquiry' CHECK (Stage IN ('inquiry','viewing_scheduled','negotiation','offer_accepted','closed','cancelled')),
  Notes TEXT, CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UpdatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS Reviews (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, PropertyId INTEGER NOT NULL REFERENCES Properties(Id) ON DELETE CASCADE,
  BuyerId INTEGER NOT NULL REFERENCES Users(Id), Rating INTEGER NOT NULL CHECK (Rating BETWEEN 1 AND 5), Comment TEXT NOT NULL,
  Status TEXT NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending','approved','rejected')),
  CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE IF NOT EXISTS Favorites (
  UserId INTEGER NOT NULL REFERENCES Users(Id), PropertyId INTEGER NOT NULL REFERENCES Properties(Id) ON DELETE CASCADE,
  CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), PRIMARY KEY (UserId, PropertyId));
CREATE TABLE IF NOT EXISTS Announcements (
  Id INTEGER PRIMARY KEY AUTOINCREMENT, Message TEXT NOT NULL, SortOrder INTEGER NOT NULL DEFAULT 0, IsActive INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS AppSettings (SettingKey TEXT PRIMARY KEY, SettingValue TEXT NOT NULL);
