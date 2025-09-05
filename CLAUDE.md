---
## Project Overview

**Project Name**: HealthYou (เฮลท์ตี้ยู) - เพื่อนคู่คิดสุขภาพคนไทย

**Repository**: https://github.com/jaroensakyod/TdeeApp.git

**Description**: Web Application ที่เป็นมิตรและใช้งานง่ายสำหรับคนไทย เพื่อช่วยให้บรรลุเป้าหมายด้านสุขภาพและการควบคุมน้ำหนักผ่านการคำนวณและติดตามผลที่เป็นระบบเฉพาะบุคคล ระบบใช้การคำนวณ TDEE ด้วยสูตร Mifflin-St Jeor และฐานข้อมูลอาหารไทยที่ครอบคลุม

**Project Goals**:

- สร้างเครื่องมือคำนวณพลังงานที่ต้องการต่อวัน (TDEE) ที่แม่นยำและเข้าใจง่าย
- ช่วยให้ผู้ใช้สามารถตั้งเป้าหมายและติดตามความคืบหน้าได้อย่างมีประสิทธิภาพ
- เป็นฐานข้อมูลอาหารไทยพร้อมรูปภาพและข้อมูลโภชนาการที่ครอบคลุม
- แนะนำโปรแกรมการออกกำลังกายที่เหมาะสมและบันทึกพลังงานที่ใช้ไป
- สร้างโปรแกรมสุขภาพส่วนบุคคลที่ปรับให้เข้ากับไลฟ์สไตล์และเป้าหมายของผู้ใช้แต่ละคน

---

## 🌏 Timezone & Date Configuration

### Thailand Timezone Settings

**Primary Timezone**: Asia/Bangkok (UTC+7)
**Date Format**: Christian Era (ค.ศ.) - YYYY-MM-DD
**Time Format**: 24-hour format (HH:MM)
**Locale**: th-TH with Christian Era calendar

### Development Guidelines

#### Date/Time Handling

```javascript
// Use this utility for consistent timezone handling
const getThailandDateTime = () => {
  return new Date().toLocaleString("th-TH", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    calendar: "gregory", // Christian Era
  });
};

// For file naming (retrospectives, logs)
const getThailandDateForFilename = () => {
  const now = new Date();
  return now.toLocaleDateString("en-CA", {
    timeZone: "Asia/Bangkok",
  }); // Returns YYYY-MM-DD format
};
```

#### File Naming Conventions

- **Retrospective Files**: `session-YYYY-MM-DD-[description].md`
- **Log Files**: `YYYY-MM-DD-[type].log`
- **Backup Files**: `backup-YYYY-MM-DD-HHMM.sql`

#### Important Notes

- **ALL timestamps** in documentation, logs, and file names must use Thailand timezone
- **Year format** must always be Christian Era (ค.ศ.) not Buddhist Era (พ.ศ.)
- **Development sessions** should reference Thailand local time
- **Retrospective files** must use correct Thailand date in filename

---

## Architecture Overview

### Core Structure

- **Framework**: Next.js (App Router)
- **Frontend/Framework**: React 18 with TypeScript
- **API Layer**: Next.js API Routes
- **Database**: SQLite (Local file) with Prisma ORM
- **File Storage**: Local static assets
- **Styling**: DaisyUI (บน Tailwind CSS)
- **Authentication**: Username/Password based authentication
- **Data Validation**: Zod with custom validation schemas

### Tech Stack

- **Frontend**: Next.js (App Router), React 18, TypeScript, DaisyUI, Tailwind CSS
- **Backend**: Node.js, Prisma ORM, SQLite
- **Database**: SQLite via Prisma with local file storage
- **Authentication**: Custom username/password authentication

### Backend API Routes

- **Authentication System** (`/api/auth/`): User authentication functionality

  - `register.ts`: User registration with username/password
  - `login.ts`: User login authentication
  - `logout.ts`: User logout functionality

- **User Management** (`/api/user/`): User profile management

  - `profile.ts`: Get and update user profile (gender, age, weight, height, activity level)

- **Master Data** (`/api/`): Core application data

  - `foods.ts`: Thai food database with nutritional information
  - `exercises.ts`: Exercise database with METs values

- **Daily Logs** (`/api/logs/`): Food and exercise tracking

  - `[date].ts`: Get daily logs for specific date
  - `food.ts`: Add/delete food log entries
  - `exercise.ts`: Add/delete exercise log entries

### Frontend User Journeys

- **User Journey Flows**:
  - **Onboarding Flow**: Landing → Register → Login → Profile Setup → Goal Setting → Dashboard
  - **Daily Usage Flow**: Dashboard → Add Food/Exercise → Search Database → Log Entry → Updated Dashboard
  - **TDEE Calculation Flow**: Profile Data → Mifflin-St Jeor Formula → Goal Selection → Target Calories
  - **Program View Flow**: Dashboard → My Program → Weekly Meal Plan → Exercise Schedule

---

## 🥗 Health & Nutrition System

### TDEE Calculation Engine

**Formula**: Mifflin-St Jeor Equation
- **Men**: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) + 5
- **Women**: BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) - 161
- **TDEE**: BMR × Activity Level Factor

### Activity Level Factors

- **Sedentary (1.2)**: Little or no exercise
- **Lightly Active (1.375)**: Light exercise 1-3 days/week
- **Moderately Active (1.55)**: Moderate exercise 3-5 days/week
- **Very Active (1.725)**: Hard exercise 6-7 days/week
- **Extremely Active (1.9)**: Very hard exercise, physical job

### Goal-Based Calorie Adjustment

- **Weight Loss**: TDEE - 500 calories (1 lb/week loss)
- **Muscle Gain**: TDEE + 300-500 calories
- **Weight Gain**: TDEE + 500 calories
- **Maintenance**: TDEE (no adjustment)

---

## 🍽️ Thai Food Database System

### Food Categories

- **อาหารจานหลัก**: ข้าวผัด, ผัดไทย, ส้มตำ, แกงต่างๆ
- **ของหวาน**: มะม่วงข้าวเหนียว, ทับทิมกรอบ, โรตี
- **เครื่องดื่ม**: ชาไทย, กาแฟ, น้ำผลไม้
- **ผลไม้**: มะม่วง, ส้ม, กล้วย, ทุเรียน
- **ขนม**: ขนมครก, ขนมชั้น, ทองยิบ

### Nutritional Data Structure

```prisma
model Food {
  id           Int      @id @default(autoincrement())
  name         String   @unique
  imageUrl     String?
  servingUnit  String   // "จาน", "ชาม", "ลูก", "แก้ว"
  calories     Int      // per serving
  carbs        Float    // grams
  protein      Float    // grams
  fat          Float    // grams
  logs         FoodLog[]
}
```

---

## 🏃‍♂️ Exercise & Activity System

### Exercise Categories

- **Cardio**: วิ่ง, เดิน, ปั่นจักรยาน, ว่ายน้ำ
- **Strength Training**: ยกน้ำหนัก, Push-ups, Sit-ups
- **Sports**: ฟุตบอล, แบดมินตัน, เทนนิส
- **Daily Activities**: ทำความสะอาดบ้าน, ขึ้นลงบันได

### METs-Based Calorie Calculation

**Formula**: Calories = METs × Weight(kg) × Duration(hours)

### Exercise Data Structure

```prisma
model Exercise {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  metsValue Float    // Metabolic Equivalent
  logs      ExerciseLog[]
}
```

---

## ⚠️ CRITICAL SAFETY RULES

### NEVER MERGE PRS YOURSELF

**DO NOT** use any commands to merge Pull Requests, such as `gh pr merge`. Your role is to create a well-documented PR and provide the link to the user.

**ONLY** provide the PR link to the user and **WAIT** for explicit user instruction to merge. The user will review and merge when ready.

### DO NOT DELETE CRITICAL FILES

You are **FORBIDDEN** from deleting or moving critical files and directories in the project. This includes, but is not limited to: `.env`, `.git/`, `node_modules/`, `package.json`, `prisma/schema.prisma`, and the main project root files. If a file or directory needs to be removed, you must explicitly ask for user permission and provide a clear explanation.

### HANDLE SENSITIVE DATA WITH CARE

You must **NEVER** include sensitive information such as API keys, passwords, or user data in any commit messages, Pull Request descriptions, or public logs. Always use environment variables for sensitive data. If you detect sensitive data, you must alert the user and **REFUSE** to proceed until the information is properly handled.

**Critical Environment Variables**:

- `DATABASE_URL` (SQLite file path)
- `JWT_SECRET` (for session management)
- `NEXTAUTH_SECRET` (if using NextAuth)

### STICK TO THE SCOPE

You are instructed to focus **ONLY** on the task described in the assigned Issue. Do not perform any refactoring, code cleanup, or new feature development unless it is explicitly part of the plan. If you encounter an opportunity to improve the code outside of the current scope, you must create a new task and discuss it with the user first.

### HEALTH DATA SAFETY

**DO NOT** modify health calculation formulas without explicit permission. The TDEE calculation uses the scientifically validated Mifflin-St Jeor equation. Any changes to health-related calculations must be thoroughly tested and validated.

---

## 🚀 Development Workflows

### The Two-Issue Pattern

This project uses a Two-Issue Pattern to separate work context from actionable plans, integrating local workflows with GitHub Issues for clarity and traceability.

- **Context Issues (`=fcs`):** Used to record the current state and context of a session on GitHub.

- **Task Issues (`=plan`):** Used to create a detailed and comprehensive plan of action on GitHub. The agent will use information from the latest Context Issue as a reference.

---

### Shortcut Commands

These commands are standard across all projects and streamline our communication with **AUTOMATED WORKFLOW INTEGRATION**.

- **`=fcs > [message]`**: Updates the `current-focus.md` file on the local machine and creates a **GitHub Context Issue** with the specified `[message]` as the title. **WARNING**: This command will only work if there are no open GitHub issues. If there are, the agent will alert you to clear the backlog before you can save a new context. To bypass this check, use the command `=fcs -f > [message]`.

- **`=plan > [question/problem]`**: Creates a **GitHub Task Issue** with a detailed and comprehensive plan of action. The agent will use all the information from the `current-focus.md` file and previous conversations to create this Issue. If an open Task Issue already exists, the agent will **update** that Issue with the latest information instead of creating a new one.

- **`=impl > [message]`**: **ENHANCED WITH AUTOMATED WORKFLOW** - Instructs the agent to execute the plan contained in the latest **GitHub Task Issue** with full automation:

  1. **Auto-Branch Creation**: Creates feature branch with proper naming (`feature/[issue-number]-[description]`)
  2. **Implementation**: Executes the planned work
  3. **Auto-Commit & Push**: Commits changes with descriptive messages and pushes to remote
  4. **Auto-PR Creation**: Creates Pull Request with proper description and issue references
  5. **Issue Updates**: Updates the plan issue with PR link and completion status
  6. **User Notification**: Provides PR link for review and approval

- **`=rrr > [message]`**: Creates a daily Retrospective file in the `docs/retrospective/` folder and creates a GitHub Issue containing a summary of the work, an AI Diary, and Honest Feedback, allowing you and the team to review the session accurately.

### 🔄 Plan Issue Management Guidelines

**CRITICAL**: For large, multi-phase projects, the agent must **UPDATE** existing plan issues instead of creating new ones.

- **When completing phases**: Update the plan issue to reflect completed phases and mark them as ✅ COMPLETED
- **Progress tracking**: Update the issue description with current status, next steps, and any blockers
- **Phase completion**: When a phase is finished, update the plan issue immediately before moving to the next phase
- **Never create new issues**: For ongoing multi-phase work, always update the existing plan issue
- **Retrospective issues**: Only create retrospective issues for session summaries, not for plan updates

### 🌿 Automated Workflow Implementation

**ENHANCED AUTOMATION**: All development workflows now include full automation to ensure consistent adherence to project guidelines.

#### Enhanced Command Behavior

The following commands now include **FULL WORKFLOW AUTOMATION**:

##### `=impl` Command Enhancement

**Automated Execution Flow:**

```
1. Parse GitHub Task Issue → Extract requirements and scope
2. Auto-Branch Creation → feature/[issue-number]-[sanitized-description]
3. Implementation Phase → Execute planned work with progress tracking
4. Auto-Commit & Push → Descriptive commits with proper formatting
5. Auto-PR Creation → Comprehensive PR with issue linking
6. Issue Updates → Update plan issue with PR link and completion status
7. User Notification → Provide PR URL for review and approval
```

##### Branch Naming Convention

- **Format**: `feature/[issue-number]-[sanitized-description]`
- **Example**: `feature/27-tdee-calculator-implementation`
- **Auto-sanitization**: Removes special characters, converts to kebab-case

##### Commit Message Standards

- **Format**: `[type]: [description] (#[issue-number])`
- **Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`
- **Example**: `feat: implement TDEE calculator with Mifflin-St Jeor formula (#25)`

##### Pull Request Automation

- **Title**: Auto-generated from issue title with proper formatting
- **Description**: Includes implementation summary, changes made, and testing notes
- **Issue Linking**: Automatic `Closes #[issue-number]` for proper tracking
- **Labels**: Auto-applied based on implementation type and scope

#### Workflow Safety Measures

- **Branch Protection**: Prevents direct commits to main/master
- **PR Validation**: Ensures all changes go through review process
- **Issue Tracking**: Maintains complete audit trail of work
- **Status Updates**: Real-time progress tracking and notifications

**CRITICAL**: **NEVER** work directly on main/master branch. **ALWAYS** create PRs for review.

### Implementation Guidelines for Automated Workflow

#### Pre-Implementation Checks

- ✅ Verify GitHub Task Issue exists and is properly formatted
- ✅ Ensure no conflicting branches exist
- ✅ Confirm GitHub CLI is authenticated and functional
- ✅ Validate repository permissions for branch creation and PR management

#### Error Handling and Fallbacks

- **Branch Creation Failure**: Falls back to manual branch creation with user guidance
- **Push Failure**: Provides manual push commands and troubleshooting steps
- **PR Creation Failure**: Falls back to manual PR creation with pre-filled templates
- **Issue Update Failure**: Logs error and provides manual update instructions

#### Quality Assurance

- **Code Review**: All PRs require manual review and approval
- **Testing**: Automated tests run on PR creation (if configured)
- **Documentation**: Auto-generated PR descriptions include implementation details
- **Rollback**: Clear instructions for reverting changes if needed

#### Monitoring and Feedback

- **Progress Tracking**: Real-time updates during implementation phases
- **Success Metrics**: PR creation success rate and review completion time
- **User Feedback**: Continuous improvement based on workflow effectiveness
- **Audit Trail**: Complete history of automated actions for debugging

---

## 🛠️ Development Commands

### Core Development

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run type-check
```

### Database Management

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# Seed database with Thai food data
npx prisma db seed

# View database in Prisma Studio
npx prisma studio
```

### Health Data Management

```bash
# Seed Thai food database
npm run seed:foods

# Seed exercise database
npm run seed:exercises

# Validate TDEE calculations
npm run test:tdee

# Update nutritional data
npm run update:nutrition
```

---

## 📈 Retrospective Workflow

When you use the `=rrr` command, the agent will create a file and an Issue with the following sections and details:

### Session Retrospective

**Session Date**: [Date in YYYY-MM-DD format, Thailand timezone]
**Start Time**: [HH:MM Thailand time]
**End Time**: [HH:MM Thailand time]
**Duration**: ~X minutes
**Primary Focus**: [Main Focus]
**Current Issue**: #XXX
**Last PR**: #XXX

### Session Summary

[Overall summary of the work done today]

### Timeline

- HH:MM - Start, review issue #XXX (Thailand time)
- HH:MM - [Event] (Thailand time)
- HH:MM - [Event] (Thailand time)
- HH:MM - Work completed (Thailand time)

### Timezone Guidelines for Retrospectives

- **File Naming**: Use `session-YYYY-MM-DD-[description].md` format with Thailand date
- **All Times**: Must be in Thailand timezone (Asia/Bangkok, UTC+7)
- **Date Format**: Christian Era (ค.ศ.) in YYYY-MM-DD format
- **Example**: `session-2025-01-25-healthyou-tdee-implementation.md`

### 📝 AI Diary (REQUIRED - DO NOT SKIP)

**⚠️ MANDATORY**: The agent must write this section in the first person.
[Record initial understanding, how the approach changed, confusing or clarifying points, decisions made, and their reasoning.]

### 💭 Honest Feedback (REQUIRED - DO NOT SKIP)

**⚠️ MANDATORY**: The agent must honestly evaluate its performance in this section.
[Assess the session's overall efficiency, tools and their limitations, clarity of communication, and suggestions for improvement.]

### What Went Well

- The successes that occurred

### What Could Improve

- Areas that could be made better

### Blockers & Resolutions

- **Blocker**: Description of the obstacle
  **Resolution**: The solution implemented

### Lessons Learned

- **Pattern**: [Pattern discovered] - [Reason why it's important]
- **Mistake**: [Mistake made] - [How to avoid it]
- **Discovery**: [New finding] - [How to apply it]

---

## 🔧 Troubleshooting

### Common Issues

#### Build Failures

```bash
# Check for type errors or syntax issues
npm run build 2>&1 | grep -A 5 "error"

# Clear cache and reinstall dependencies
rm -rf node_modules .next .cache
npm install

# Reset Prisma client
npx prisma generate
```

#### Database Issues

```bash
# Reset database connection
npx prisma db push --force-reset

# Check database connection
npx prisma db pull

# Regenerate Prisma client
npx prisma generate

# Reseed database
npx prisma db seed
```

#### TDEE Calculation Issues

```bash
# Test TDEE calculations
npm run test:tdee

# Validate user profile data
npm run validate:profiles

# Check formula implementation
npm run test:mifflin-st-jeor
```

#### Port Conflicts

```bash
# Find the process using port 3000
lsof -i :3000

# Kill the process
kill -9 [PID]

# Use alternative port
npm run dev -- -p 3001
```

#### Thai Food Database Issues

```bash
# Reseed food database
npm run seed:foods

# Validate nutritional data
npm run validate:nutrition

# Update food images
npm run update:food-images
```

### Performance Monitoring

- **Core Web Vitals**: Monitor LCP (<2.5s), FID (<100ms), CLS (<0.1)
- **API Response Times**: Target <500ms average
- **Database Queries**: Monitor slow queries via Prisma logs
- **TDEE Calculation Performance**: Track calculation response times
- **Error Rates**: Monitor via custom logging and error tracking
- **User Health Data**: Ensure data accuracy and validation