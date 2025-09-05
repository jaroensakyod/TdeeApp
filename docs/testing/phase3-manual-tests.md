# Phase 3 Manual Testing Scripts

**HealthYou - Complete (Advanced Features) Testing**  
**Version**: 1.0  
**Date**: 2025-01-25

---

## Test Environment Setup

### Prerequisites
- [ ] Phase 1 and Phase 2 tests all passing
- [ ] Meal planning system implemented
- [ ] Exercise program system implemented
- [ ] Analytics and insights features implemented
- [ ] Advanced goal tracking implemented
- [ ] Development server running

### Test Data
```
Sample Meal Plans:
- ลดน้ำหนัก 7 วัน: 1,500 calories/day
- เพิ่มกล้ามเนื้อ 7 วัน: 2,200 calories/day
- รักษาน้ำหนัก 7 วัน: 1,800 calories/day

Sample Exercise Programs:
- โปรแกรมลดน้ำหนัก: 4 สัปดาห์
- โปรแกรมเพิ่มกล้ามเนื้อ: 6 สัปดาห์
- โปรแกรมคาร์ดิโอ: 3 สัปดาห์

Sample Analytics Data:
- 30 วันของข้อมูลการบันทึก
- ข้อมูลน้ำหนักหลายจุด
- ข้อมูลการออกกำลังกายที่หลากหลาย
```

---

## 1. Meal Planning System Tests

### Test 1.1: Meal Plan Generation
**Objective**: Verify system can generate appropriate meal plans

**Steps**:
1. Navigate to "Meal Planning" section
2. Select goal: "ลดน้ำหนัก"
3. Set target calories: 1,500/day
4. Generate 7-day meal plan
5. Review generated plan

**Expected Results**:
- [ ] Plan generated within 5 seconds
- [ ] Daily calories match target (±50 calories)
- [ ] Meals include variety of Thai foods
- [ ] Macronutrient balance is appropriate
- [ ] Plan includes breakfast, lunch, dinner, snacks
- [ ] Foods are realistic and available

### Test 1.2: Meal Plan Customization
**Objective**: Verify users can customize generated meal plans

**Steps**:
1. Generate a meal plan
2. Replace "ข้าวผัดกุ้ง" with "ข้าวผัดไก่"
3. Adjust portion size of "ส้มตำ" from 1 to 1.5 จาน
4. Add extra snack: "กล้วยหอม 2 ลูก"
5. Save customized plan

**Expected Results**:
- [ ] Food substitution works smoothly
- [ ] Portion adjustments update calories correctly
- [ ] Additional items can be added
- [ ] Total daily calories recalculated
- [ ] Customizations save properly
- [ ] Plan remains balanced

### Test 1.3: Meal Plan Templates
**Objective**: Verify predefined meal plan templates work

**Steps**:
1. Browse available meal plan templates
2. Select "แผนลดน้ำหนัก 7 วัน"
3. Apply template to current week
4. Check template details

**Expected Results**:
- [ ] Templates load correctly
- [ ] Template descriptions are clear
- [ ] Templates apply to calendar properly
- [ ] Template calories match descriptions
- [ ] Multiple templates available for different goals

### Test 1.4: Weekly Meal Planning
**Objective**: Verify weekly meal planning interface works

**Steps**:
1. Open weekly meal planner
2. Assign different meals to different days
3. Copy Monday's plan to Wednesday
4. Generate shopping list from plan

**Expected Results**:
- [ ] Weekly calendar view is clear
- [ ] Drag-and-drop or assignment works
- [ ] Copy functionality works correctly
- [ ] Shopping list generated accurately
- [ ] Shopping list groups ingredients properly

### Test 1.5: Meal Plan Adherence Tracking
**Objective**: Verify system tracks adherence to meal plans

**Steps**:
1. Set active meal plan
2. Log actual food consumption
3. Compare actual vs planned
4. Check adherence percentage

**Expected Results**:
- [ ] System compares planned vs actual intake
- [ ] Adherence percentage calculated correctly
- [ ] Visual indicators show compliance
- [ ] Deviations are highlighted
- [ ] Suggestions provided for better adherence

---

## 2. Exercise Program System Tests

### Test 2.1: Exercise Program Creation
**Objective**: Verify system can create structured exercise programs

**Steps**:
1. Navigate to "Exercise Programs"
2. Create new program: "ลดน้ำหนัก 4 สัปดาห์"
3. Add Week 1: 3 days cardio, 2 days strength
4. Set progression for subsequent weeks
5. Save program

**Expected Results**:
- [ ] Program creation interface is intuitive
- [ ] Weekly structure can be defined
- [ ] Exercise types can be assigned
- [ ] Progression rules can be set
- [ ] Program saves with all details

### Test 2.2: Exercise Program Templates
**Objective**: Verify predefined exercise program templates

**Steps**:
1. Browse exercise program templates
2. Select "โปรแกรมลดน้ำหนักสำหรับมือใหม่"
3. Preview program details
4. Start program

**Expected Results**:
- [ ] Templates are well-designed and realistic
- [ ] Program details show duration, frequency, intensity
- [ ] Templates can be previewed before starting
- [ ] Starting program activates it properly
- [ ] Multiple templates for different goals/levels

### Test 2.3: Daily Workout Scheduling
**Objective**: Verify daily workout scheduling and tracking

**Steps**:
1. Start an exercise program
2. Check today's scheduled workout
3. Complete workout by logging exercises
4. Mark workout as completed
5. Check progress tracking

**Expected Results**:
- [ ] Daily workouts clearly scheduled
- [ ] Workout details accessible
- [ ] Exercises can be logged against workout
- [ ] Completion tracking works
- [ ] Progress updates correctly

### Test 2.4: Exercise Program Progression
**Objective**: Verify program progression and adaptation

**Steps**:
1. Complete Week 1 of a program
2. Check Week 2 adjustments
3. Verify intensity/duration increases
4. Test rest day scheduling

**Expected Results**:
- [ ] Program automatically progresses
- [ ] Intensity increases appropriately
- [ ] Rest days are scheduled correctly
- [ ] Progression follows program design
- [ ] User can see upcoming workouts

### Test 2.5: Exercise Program Customization
**Objective**: Verify users can customize exercise programs

**Steps**:
1. Start a program template
2. Modify workout intensity
3. Replace an exercise with alternative
4. Adjust workout frequency
5. Save customizations

**Expected Results**:
- [ ] Program parameters can be adjusted
- [ ] Exercise substitutions work
- [ ] Frequency changes update schedule
- [ ] Customizations persist
- [ ] Program remains coherent after changes

---

## 3. Analytics and Insights Tests

### Test 3.1: Weight Progress Analytics
**Objective**: Verify weight tracking and trend analysis

**Steps**:
1. Enter weight data for past 30 days
2. View weight progress chart
3. Check trend line and statistics
4. Test different time ranges

**Expected Results**:
- [ ] Weight chart displays correctly
- [ ] Trend line shows direction of change
- [ ] Statistics show rate of change
- [ ] Different time ranges work (7d, 30d, 90d)
- [ ] Chart is interactive and readable

### Test 3.2: Calorie Intake Analytics
**Objective**: Verify calorie intake analysis and patterns

**Steps**:
1. Review 30 days of calorie intake data
2. Check daily average calculations
3. View weekly patterns
4. Identify highest/lowest intake days

**Expected Results**:
- [ ] Calorie intake chart shows daily values
- [ ] Average calculations are correct
- [ ] Weekly patterns are identifiable
- [ ] Outliers are highlighted
- [ ] Data is accurate and up-to-date

### Test 3.3: Exercise Analytics
**Objective**: Verify exercise tracking and analysis

**Steps**:
1. Review exercise frequency over time
2. Check calories burned trends
3. Analyze exercise type distribution
4. View workout consistency metrics

**Expected Results**:
- [ ] Exercise frequency chart is accurate
- [ ] Calories burned trends are correct
- [ ] Exercise types properly categorized
- [ ] Consistency metrics are meaningful
- [ ] Data helps identify patterns

### Test 3.4: Goal Progress Analytics
**Objective**: Verify goal tracking and progress analysis

**Steps**:
1. Set weight loss goal: lose 5kg in 10 weeks
2. Track progress over several weeks
3. View goal progress visualization
4. Check projected completion date

**Expected Results**:
- [ ] Goal progress clearly visualized
- [ ] Current progress vs target shown
- [ ] Projected completion date calculated
- [ ] Progress rate analysis provided
- [ ] Recommendations for staying on track

### Test 3.5: Nutritional Insights
**Objective**: Verify nutritional analysis and recommendations

**Steps**:
1. Review macronutrient distribution over time
2. Check micronutrient analysis (if available)
3. View nutritional balance insights
4. Check recommendations for improvement

**Expected Results**:
- [ ] Macronutrient charts are accurate
- [ ] Balance analysis is meaningful
- [ ] Insights are actionable
- [ ] Recommendations are personalized
- [ ] Data helps improve nutrition

---

## 4. Advanced Goal Tracking Tests

### Test 4.1: Multiple Goal Management
**Objective**: Verify users can manage multiple concurrent goals

**Steps**:
1. Set primary goal: "ลดน้ำหนัก 3 กิโลกรัม"
2. Add secondary goal: "วิ่งได้ 5 กิโลเมตร"
3. Add habit goal: "ดื่มน้ำ 8 แก้วต่อวัน"
4. Track progress on all goals

**Expected Results**:
- [ ] Multiple goals can be active simultaneously
- [ ] Each goal tracks independently
- [ ] Progress shown for all goals
- [ ] Goals don't conflict with each other
- [ ] Priority levels can be set

### Test 4.2: Goal Milestone Tracking
**Objective**: Verify milestone tracking within larger goals

**Steps**:
1. Set goal: "ลดน้ำหนัก 10 กิโลกรัม"
2. Define milestones: 2kg, 5kg, 8kg, 10kg
3. Track progress through milestones
4. Celebrate milestone achievements

**Expected Results**:
- [ ] Milestones clearly defined
- [ ] Progress tracked against milestones
- [ ] Milestone achievements celebrated
- [ ] Visual progress indicators work
- [ ] Motivation maintained through milestones

### Test 4.3: Goal Adjustment and Modification
**Objective**: Verify goals can be adjusted based on progress

**Steps**:
1. Set initial goal with timeline
2. Track progress for several weeks
3. Adjust goal target or timeline
4. Verify tracking continues correctly

**Expected Results**:
- [ ] Goals can be modified mid-progress
- [ ] Historical data is preserved
- [ ] New targets are realistic
- [ ] Progress tracking adapts to changes
- [ ] Reasons for changes can be recorded

### Test 4.4: Goal Achievement and Rewards
**Objective**: Verify goal completion and reward system

**Steps**:
1. Complete a short-term goal
2. Check achievement notification
3. View achievement history
4. Set new goal after completion

**Expected Results**:
- [ ] Goal completion detected automatically
- [ ] Achievement notifications are motivating
- [ ] Achievement history is maintained
- [ ] New goals can be set easily
- [ ] Success builds momentum for new goals

---

## 5. Integration and Workflow Tests

### Test 5.1: Meal Plan to Food Log Integration
**Objective**: Verify seamless integration between meal planning and logging

**Steps**:
1. Create meal plan for today
2. Use "Log from Meal Plan" feature
3. Modify logged quantities
4. Check plan adherence tracking

**Expected Results**:
- [ ] Meal plan items can be logged easily
- [ ] One-click logging from meal plan
- [ ] Modifications don't break plan tracking
- [ ] Adherence calculated correctly
- [ ] Workflow is efficient and intuitive

### Test 5.2: Exercise Program to Exercise Log Integration
**Objective**: Verify integration between exercise programs and logging

**Steps**:
1. Start exercise program
2. Log today's scheduled workout
3. Modify exercise duration
4. Mark workout as completed

**Expected Results**:
- [ ] Scheduled exercises appear in logging
- [ ] Easy to log from program
- [ ] Modifications are allowed
- [ ] Program progress updates correctly
- [ ] Completion tracking works

### Test 5.3: Analytics Data Flow
**Objective**: Verify data flows correctly to analytics

**Steps**:
1. Log various foods and exercises
2. Update weight measurement
3. Check analytics updates
4. Verify data consistency

**Expected Results**:
- [ ] All logged data appears in analytics
- [ ] Updates are near real-time
- [ ] Data consistency maintained
- [ ] No missing or duplicate data
- [ ] Charts update automatically

### Test 5.4: Goal Progress Integration
**Objective**: Verify goals integrate with all tracking data

**Steps**:
1. Set weight loss goal
2. Log food and exercise for several days
3. Update weight measurement
4. Check goal progress updates

**Expected Results**:
- [ ] Goal progress reflects all relevant data
- [ ] Weight changes update goal progress
- [ ] Calorie deficit/surplus considered
- [ ] Exercise contributions calculated
- [ ] Progress predictions are reasonable

---

## 6. Performance and Scalability Tests

### Test 6.1: Large Dataset Performance
**Objective**: Verify app performs well with extensive data

**Steps**:
1. Import/create 6 months of food logs
2. Import/create 6 months of exercise logs
3. Test analytics loading times
4. Test search performance

**Expected Results**:
- [ ] Analytics load within 5 seconds
- [ ] Search remains fast (<1 second)
- [ ] UI remains responsive
- [ ] No memory leaks or crashes
- [ ] Database queries optimized

### Test 6.2: Complex Meal Plan Performance
**Objective**: Verify performance with complex meal plans

**Steps**:
1. Create meal plans for 4 weeks
2. Generate multiple plan variations
3. Test plan generation speed
4. Test plan modification performance

**Expected Results**:
- [ ] Plan generation completes within 10 seconds
- [ ] Modifications are responsive
- [ ] Multiple plans can be managed
- [ ] No performance degradation

### Test 6.3: Exercise Program Complexity
**Objective**: Verify performance with complex exercise programs

**Steps**:
1. Create 12-week exercise program
2. Add multiple exercise variations
3. Test program progression calculations
4. Test schedule generation

**Expected Results**:
- [ ] Complex programs load quickly
- [ ] Progression calculations are fast
- [ ] Schedule generation is responsive
- [ ] No performance issues with complexity

---

## 7. Data Export and Backup Tests

### Test 7.1: Data Export Functionality
**Objective**: Verify users can export their data

**Steps**:
1. Navigate to data export section
2. Select date range for export
3. Choose export format (CSV, PDF)
4. Download exported data
5. Verify export completeness

**Expected Results**:
- [ ] Export options are available
- [ ] Date range selection works
- [ ] Multiple formats supported
- [ ] Download completes successfully
- [ ] Exported data is complete and accurate

### Test 7.2: Data Import Functionality
**Objective**: Verify data can be imported (if supported)

**Steps**:
1. Export data from system
2. Clear some data
3. Import previously exported data
4. Verify data restoration

**Expected Results**:
- [ ] Import functionality works
- [ ] Data format validation
- [ ] Duplicate handling
- [ ] Data integrity maintained
- [ ] Import process is user-friendly

---

## 8. Advanced User Experience Tests

### Test 8.1: Personalization Features
**Objective**: Verify system adapts to user preferences

**Steps**:
1. Use system for several weeks
2. Check personalized recommendations
3. Verify favorite foods/exercises
4. Test adaptive meal suggestions

**Expected Results**:
- [ ] System learns user preferences
- [ ] Recommendations become more relevant
- [ ] Favorites are easily accessible
- [ ] Suggestions improve over time

### Test 8.2: Motivation and Engagement Features
**Objective**: Verify features that maintain user engagement

**Steps**:
1. Check achievement badges/rewards
2. Test streak tracking
3. Review motivational messages
4. Test social features (if any)

**Expected Results**:
- [ ] Achievement system is motivating
- [ ] Streaks encourage consistency
- [ ] Messages are encouraging and relevant
- [ ] Features maintain long-term engagement

### Test 8.3: Accessibility Features
**Objective**: Verify app is accessible to users with disabilities

**Steps**:
1. Test keyboard navigation
2. Check screen reader compatibility
3. Verify color contrast
4. Test with accessibility tools

**Expected Results**:
- [ ] Full keyboard navigation support
- [ ] Screen reader friendly
- [ ] Adequate color contrast
- [ ] Accessibility standards met

---

## 9. Error Handling and Edge Cases

### Test 9.1: Data Corruption Recovery
**Objective**: Verify system handles data corruption gracefully

**Steps**:
1. Simulate corrupted meal plan data
2. Test system response
3. Verify recovery mechanisms
4. Check data integrity validation

**Expected Results**:
- [ ] Corruption detected automatically
- [ ] Graceful degradation
- [ ] Recovery options provided
- [ ] Data integrity maintained
- [ ] User informed of issues

### Test 9.2: Extreme Data Values
**Objective**: Verify system handles extreme values properly

**Steps**:
1. Test with very high calorie foods
2. Test with very long exercise durations
3. Test with extreme weight values
4. Test with very old dates

**Expected Results**:
- [ ] Extreme values handled gracefully
- [ ] Appropriate validation and warnings
- [ ] System remains stable
- [ ] Calculations remain accurate

### Test 9.3: Concurrent User Actions
**Objective**: Verify system handles multiple simultaneous actions

**Steps**:
1. Open multiple browser tabs
2. Perform different actions simultaneously
3. Test data synchronization
4. Check for conflicts

**Expected Results**:
- [ ] No data conflicts
- [ ] Proper synchronization
- [ ] Consistent state across tabs
- [ ] No data loss

---

## 10. Security and Privacy Tests

### Test 10.1: Data Privacy Protection
**Objective**: Verify user data is properly protected

**Steps**:
1. Check data encryption
2. Verify access controls
3. Test data anonymization
4. Check privacy settings

**Expected Results**:
- [ ] Sensitive data encrypted
- [ ] Proper access controls
- [ ] Privacy settings respected
- [ ] Data handling complies with regulations

### Test 10.2: Session Security
**Objective**: Verify session management is secure

**Steps**:
1. Test session timeout
2. Check logout functionality
3. Test concurrent session handling
4. Verify session data protection

**Expected Results**:
- [ ] Sessions timeout appropriately
- [ ] Logout clears session data
- [ ] Concurrent sessions handled properly
- [ ] Session data is secure

---

## Success Criteria

**Phase 3 is considered successful when:**
- [ ] Meal planning system is fully functional and user-friendly
- [ ] Exercise program system provides structured workout plans
- [ ] Analytics provide meaningful insights and trends
- [ ] Advanced goal tracking motivates and guides users
- [ ] All systems integrate seamlessly
- [ ] Performance remains excellent with complex data
- [ ] Data export/import works reliably
- [ ] User experience is exceptional and engaging
- [ ] Error handling is robust and user-friendly
- [ ] Security and privacy are properly maintained
- [ ] All Phase 1 and Phase 2 functionality still works perfectly

**Ready for Production when:**
- [ ] All Phase 3 tests pass consistently
- [ ] User acceptance testing is positive
- [ ] Performance benchmarks are met
- [ ] Security audit is passed
- [ ] Documentation is complete
- [ ] Support processes are in place
- [ ] Deployment procedures are tested
- [ ] Monitoring and analytics are configured

---

## Bug Report Template

**Bug ID**: [Unique identifier]  
**Date**: [Date found]  
**Tester**: [Tester name]  
**Phase**: Phase 3  
**Priority**: [High/Medium/Low]  
**Severity**: [Critical/Major/Minor]  

**Summary**: [Brief description]

**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Result**: [What should happen]

**Actual Result**: [What actually happened]

**Environment**:
- Browser: [Browser and version]
- OS: [Operating system]
- Screen size: [If relevant]

**Additional Notes**: [Any other relevant information]

**Screenshots**: [If applicable]

---

## Test Execution Checklist

### Pre-Testing
- [ ] Test environment set up correctly
- [ ] Test data prepared
- [ ] All prerequisites met
- [ ] Testing tools ready

### During Testing
- [ ] Follow test steps exactly
- [ ] Document all results
- [ ] Report bugs immediately
- [ ] Take screenshots for issues

### Post-Testing
- [ ] All tests executed
- [ ] Results documented
- [ ] Bugs reported and tracked
- [ ] Test summary completed
- [ ] Recommendations provided