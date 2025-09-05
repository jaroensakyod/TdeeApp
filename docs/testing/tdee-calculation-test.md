# TDEE Calculation Test Script

**HealthYou - TDEE Formula Validation**  
**Version**: 1.0  
**Date**: 2025-01-25

---

## Overview

This document provides comprehensive test cases and validation scripts for the TDEE (Total Daily Energy Expenditure) calculation using the Mifflin-St Jeor equation. The tests ensure accuracy, edge case handling, and consistency across different user profiles.

---

## TDEE Calculation Formula

### Mifflin-St Jeor Equation

**For Men:**
```
BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) + 5
```

**For Women:**
```
BMR = 10 × weight(kg) + 6.25 × height(cm) - 5 × age(years) - 161
```

**TDEE Calculation:**
```
TDEE = BMR × Activity Level Factor
```

### Activity Level Factors
- **Sedentary (1.2)**: Little or no exercise
- **Lightly Active (1.375)**: Light exercise 1-3 days/week
- **Moderately Active (1.55)**: Moderate exercise 3-5 days/week
- **Very Active (1.725)**: Hard exercise 6-7 days/week
- **Extremely Active (1.9)**: Very hard exercise, physical job

---

## Test Cases

### Test Case 1: Standard Male Profile
**Profile:**
- Gender: Male
- Age: 30 years
- Weight: 70 kg
- Height: 175 cm
- Activity Level: Moderately Active (1.55)

**Manual Calculation:**
```
BMR = 10 × 70 + 6.25 × 175 - 5 × 30 + 5
BMR = 700 + 1093.75 - 150 + 5
BMR = 1648.75 calories/day

TDEE = 1648.75 × 1.55
TDEE = 2555.56 calories/day
```

**Expected Result:** 2556 calories/day (rounded)

**Test Steps:**
1. Create user profile with above parameters
2. Calculate TDEE using application
3. Compare result with expected value
4. Verify result is within ±1 calorie tolerance

**Validation:**
- [ ] BMR calculation: 1649 calories (±1)
- [ ] TDEE calculation: 2556 calories (±1)
- [ ] Calculation completes without errors
- [ ] Result is displayed correctly

---

### Test Case 2: Standard Female Profile
**Profile:**
- Gender: Female
- Age: 25 years
- Weight: 55 kg
- Height: 160 cm
- Activity Level: Lightly Active (1.375)

**Manual Calculation:**
```
BMR = 10 × 55 + 6.25 × 160 - 5 × 25 - 161
BMR = 550 + 1000 - 125 - 161
BMR = 1264 calories/day

TDEE = 1264 × 1.375
TDEE = 1738 calories/day
```

**Expected Result:** 1738 calories/day

**Test Steps:**
1. Create female user profile with above parameters
2. Calculate TDEE using application
3. Compare result with expected value

**Validation:**
- [ ] BMR calculation: 1264 calories (±1)
- [ ] TDEE calculation: 1738 calories (±1)
- [ ] Gender difference properly applied
- [ ] Result is accurate

---

### Test Case 3: Sedentary Lifestyle
**Profile:**
- Gender: Male
- Age: 45 years
- Weight: 80 kg
- Height: 180 cm
- Activity Level: Sedentary (1.2)

**Manual Calculation:**
```
BMR = 10 × 80 + 6.25 × 180 - 5 × 45 + 5
BMR = 800 + 1125 - 225 + 5
BMR = 1705 calories/day

TDEE = 1705 × 1.2
TDEE = 2046 calories/day
```

**Expected Result:** 2046 calories/day

**Validation:**
- [ ] Sedentary activity level applied correctly
- [ ] Lower TDEE reflects reduced activity
- [ ] Calculation accuracy maintained

---

### Test Case 4: Extremely Active Lifestyle
**Profile:**
- Gender: Female
- Age: 22 years
- Weight: 60 kg
- Height: 170 cm
- Activity Level: Extremely Active (1.9)

**Manual Calculation:**
```
BMR = 10 × 60 + 6.25 × 170 - 5 × 22 - 161
BMR = 600 + 1062.5 - 110 - 161
BMR = 1391.5 calories/day

TDEE = 1391.5 × 1.9
TDEE = 2643.85 calories/day
```

**Expected Result:** 2644 calories/day (rounded)

**Validation:**
- [ ] Extremely active level applied correctly
- [ ] Higher TDEE reflects increased activity
- [ ] Female formula used correctly

---

### Test Case 5: Elderly User
**Profile:**
- Gender: Male
- Age: 70 years
- Weight: 65 kg
- Height: 170 cm
- Activity Level: Lightly Active (1.375)

**Manual Calculation:**
```
BMR = 10 × 65 + 6.25 × 170 - 5 × 70 + 5
BMR = 650 + 1062.5 - 350 + 5
BMR = 1367.5 calories/day

TDEE = 1367.5 × 1.375
TDEE = 1880.31 calories/day
```

**Expected Result:** 1880 calories/day (rounded)

**Validation:**
- [ ] Age factor properly reduces BMR
- [ ] Calculation handles older age correctly
- [ ] Result is reasonable for elderly user

---

### Test Case 6: Young Adult
**Profile:**
- Gender: Female
- Age: 18 years
- Weight: 50 kg
- Height: 155 cm
- Activity Level: Very Active (1.725)

**Manual Calculation:**
```
BMR = 10 × 50 + 6.25 × 155 - 5 × 18 - 161
BMR = 500 + 968.75 - 90 - 161
BMR = 1217.75 calories/day

TDEE = 1217.75 × 1.725
TDEE = 2100.62 calories/day
```

**Expected Result:** 2101 calories/day (rounded)

**Validation:**
- [ ] Young age calculation correct
- [ ] Lower weight properly reflected
- [ ] Very active level applied correctly

---

## Edge Case Testing

### Test Case 7: Minimum Values
**Profile:**
- Gender: Female
- Age: 18 years (minimum reasonable age)
- Weight: 40 kg (minimum reasonable weight)
- Height: 140 cm (minimum reasonable height)
- Activity Level: Sedentary (1.2)

**Manual Calculation:**
```
BMR = 10 × 40 + 6.25 × 140 - 5 × 18 - 161
BMR = 400 + 875 - 90 - 161
BMR = 1024 calories/day

TDEE = 1024 × 1.2
TDEE = 1228.8 calories/day
```

**Expected Result:** 1229 calories/day (rounded)

**Validation:**
- [ ] Minimum values handled correctly
- [ ] No negative or zero results
- [ ] Calculation remains stable
- [ ] Result is physiologically reasonable

### Test Case 8: Maximum Values
**Profile:**
- Gender: Male
- Age: 80 years (maximum reasonable age)
- Weight: 150 kg (maximum reasonable weight)
- Height: 200 cm (maximum reasonable height)
- Activity Level: Extremely Active (1.9)

**Manual Calculation:**
```
BMR = 10 × 150 + 6.25 × 200 - 5 × 80 + 5
BMR = 1500 + 1250 - 400 + 5
BMR = 2355 calories/day

TDEE = 2355 × 1.9
TDEE = 4474.5 calories/day
```

**Expected Result:** 4475 calories/day (rounded)

**Validation:**
- [ ] Maximum values handled correctly
- [ ] High TDEE is reasonable for large, active person
- [ ] No overflow or calculation errors
- [ ] Result displays properly

### Test Case 9: Decimal Input Values
**Profile:**
- Gender: Female
- Age: 28 years
- Weight: 62.5 kg (decimal weight)
- Height: 167.5 cm (decimal height)
- Activity Level: Moderately Active (1.55)

**Manual Calculation:**
```
BMR = 10 × 62.5 + 6.25 × 167.5 - 5 × 28 - 161
BMR = 625 + 1046.875 - 140 - 161
BMR = 1370.875 calories/day

TDEE = 1370.875 × 1.55
TDEE = 2124.86 calories/day
```

**Expected Result:** 2125 calories/day (rounded)

**Validation:**
- [ ] Decimal inputs handled correctly
- [ ] Precision maintained in calculations
- [ ] Rounding applied appropriately
- [ ] No precision loss errors

---

## Goal-Based Calorie Adjustment Testing

### Test Case 10: Weight Loss Goal
**Base Profile:**
- TDEE: 2000 calories/day
- Goal: Weight Loss
- Target: Lose 0.5 kg/week

**Calculation:**
```
Calorie deficit needed = 0.5 kg × 7700 calories/kg ÷ 7 days
Daily deficit = 550 calories
Target calories = 2000 - 550 = 1450 calories/day
```

**Expected Result:** 1450 calories/day

**Validation:**
- [ ] Weight loss calculation correct
- [ ] Appropriate deficit applied
- [ ] Result is safe (not below 1200 for women, 1500 for men)
- [ ] Goal timeline realistic

### Test Case 11: Weight Gain Goal
**Base Profile:**
- TDEE: 1800 calories/day
- Goal: Weight Gain
- Target: Gain 0.25 kg/week

**Calculation:**
```
Calorie surplus needed = 0.25 kg × 7700 calories/kg ÷ 7 days
Daily surplus = 275 calories
Target calories = 1800 + 275 = 2075 calories/day
```

**Expected Result:** 2075 calories/day

**Validation:**
- [ ] Weight gain calculation correct
- [ ] Appropriate surplus applied
- [ ] Result is reasonable
- [ ] Goal timeline achievable

### Test Case 12: Maintenance Goal
**Base Profile:**
- TDEE: 2200 calories/day
- Goal: Maintain Weight

**Calculation:**
```
Target calories = TDEE = 2200 calories/day
```

**Expected Result:** 2200 calories/day

**Validation:**
- [ ] Maintenance goal uses TDEE directly
- [ ] No adjustment applied
- [ ] Result matches TDEE exactly

---

## Automated Test Script Template

### JavaScript Test Function
```javascript
// TDEE Calculation Test Function
function testTDEECalculation(testCase) {
  const { gender, age, weight, height, activityLevel, expected } = testCase;
  
  // Calculate BMR
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  
  // Calculate TDEE
  const tdee = bmr * activityLevel;
  
  // Round to nearest calorie
  const roundedTDEE = Math.round(tdee);
  
  // Validate result
  const tolerance = 1; // ±1 calorie tolerance
  const isValid = Math.abs(roundedTDEE - expected) <= tolerance;
  
  return {
    testCase: testCase.name,
    calculated: roundedTDEE,
    expected: expected,
    passed: isValid,
    difference: roundedTDEE - expected
  };
}

// Test Cases Array
const testCases = [
  {
    name: "Standard Male",
    gender: "male",
    age: 30,
    weight: 70,
    height: 175,
    activityLevel: 1.55,
    expected: 2556
  },
  {
    name: "Standard Female",
    gender: "female",
    age: 25,
    weight: 55,
    height: 160,
    activityLevel: 1.375,
    expected: 1738
  },
  // Add more test cases...
];

// Run all tests
function runAllTDEETests() {
  console.log("Running TDEE Calculation Tests...");
  
  let passedTests = 0;
  let totalTests = testCases.length;
  
  testCases.forEach(testCase => {
    const result = testTDEECalculation(testCase);
    
    console.log(`Test: ${result.testCase}`);
    console.log(`  Calculated: ${result.calculated} calories`);
    console.log(`  Expected: ${result.expected} calories`);
    console.log(`  Status: ${result.passed ? 'PASS' : 'FAIL'}`);
    
    if (!result.passed) {
      console.log(`  Difference: ${result.difference} calories`);
    }
    
    if (result.passed) passedTests++;
    console.log("");
  });
  
  console.log(`Test Summary: ${passedTests}/${totalTests} tests passed`);
  return passedTests === totalTests;
}
```

### Manual Testing Checklist

**For each test case:**
- [ ] Input all profile parameters
- [ ] Trigger TDEE calculation
- [ ] Record calculated result
- [ ] Compare with expected result
- [ ] Verify result is within tolerance
- [ ] Check for any error messages
- [ ] Verify UI displays result correctly

---

## Performance Testing

### Test Case 13: Calculation Speed
**Objective:** Verify TDEE calculation completes quickly

**Test Steps:**
1. Prepare 100 different user profiles
2. Measure time to calculate TDEE for each
3. Calculate average calculation time
4. Verify no memory leaks

**Expected Results:**
- [ ] Each calculation completes in <1ms
- [ ] Average time is consistent
- [ ] No performance degradation over time
- [ ] Memory usage remains stable

### Test Case 14: Concurrent Calculations
**Objective:** Verify multiple simultaneous calculations

**Test Steps:**
1. Trigger 10 TDEE calculations simultaneously
2. Verify all complete successfully
3. Check results are accurate
4. Ensure no race conditions

**Expected Results:**
- [ ] All calculations complete successfully
- [ ] Results are accurate for each profile
- [ ] No interference between calculations
- [ ] System remains responsive

---

## Error Handling Testing

### Test Case 15: Invalid Input Handling
**Test Invalid Inputs:**

```javascript
// Test invalid inputs
const invalidInputs = [
  { age: -5, weight: 70, height: 175 },      // Negative age
  { age: 30, weight: 0, height: 175 },       // Zero weight
  { age: 30, weight: 70, height: -10 },      // Negative height
  { age: 200, weight: 70, height: 175 },     // Unrealistic age
  { age: 30, weight: 500, height: 175 },     // Unrealistic weight
  { age: 30, weight: 70, height: 300 },      // Unrealistic height
  { age: "abc", weight: 70, height: 175 },   // Non-numeric age
  { age: null, weight: 70, height: 175 },    // Null values
  { age: undefined, weight: 70, height: 175 } // Undefined values
];
```

**Expected Behavior:**
- [ ] Invalid inputs are rejected
- [ ] Appropriate error messages shown
- [ ] Application doesn't crash
- [ ] User is guided to correct input
- [ ] Default values suggested if appropriate

### Test Case 16: Boundary Value Testing
**Test Boundary Values:**

```javascript
const boundaryTests = [
  { age: 18, weight: 40, height: 140 },    // Minimum reasonable values
  { age: 80, weight: 150, height: 200 },   // Maximum reasonable values
  { age: 17.9, weight: 39.9, height: 139.9 }, // Just below minimum
  { age: 80.1, weight: 150.1, height: 200.1 } // Just above maximum
];
```

**Expected Behavior:**
- [ ] Boundary values handled correctly
- [ ] Warnings for extreme values
- [ ] Calculations remain accurate
- [ ] Results are physiologically reasonable

---

## Integration Testing

### Test Case 17: Database Integration
**Objective:** Verify TDEE calculation integrates with user profile storage

**Test Steps:**
1. Create user profile in database
2. Calculate TDEE from stored profile
3. Update profile parameters
4. Recalculate TDEE
5. Verify calculations use updated data

**Expected Results:**
- [ ] Profile data retrieved correctly
- [ ] TDEE calculated from database values
- [ ] Updates reflected in calculations
- [ ] Data consistency maintained

### Test Case 18: API Integration
**Objective:** Verify TDEE calculation through API endpoints

**Test Steps:**
1. Send POST request with profile data
2. Receive TDEE calculation response
3. Verify response format and accuracy
4. Test error responses for invalid data

**Expected Results:**
- [ ] API returns correct TDEE values
- [ ] Response format is consistent
- [ ] Error handling works properly
- [ ] Response times are acceptable

---

## Regression Testing

### Test Case 19: Formula Consistency
**Objective:** Verify TDEE calculations remain consistent across updates

**Test Steps:**
1. Run standard test cases
2. Record all results
3. After code updates, re-run same tests
4. Compare results for consistency

**Expected Results:**
- [ ] Results identical to previous runs
- [ ] No unexpected changes in calculations
- [ ] Formula implementation unchanged
- [ ] Precision maintained

### Test Case 20: Cross-Platform Consistency
**Objective:** Verify calculations are consistent across different environments

**Test Steps:**
1. Run tests on different browsers
2. Test on mobile devices
3. Compare results across platforms
4. Verify floating-point consistency

**Expected Results:**
- [ ] Results identical across browsers
- [ ] Mobile calculations match desktop
- [ ] No platform-specific variations
- [ ] Floating-point precision consistent

---

## Test Execution Summary

### Test Results Template

```
TDEE Calculation Test Results
Date: [Test Date]
Tester: [Tester Name]
Environment: [Test Environment]

Test Summary:
- Total Tests: [Number]
- Passed: [Number]
- Failed: [Number]
- Success Rate: [Percentage]

Failed Tests:
[List any failed tests with details]

Performance Metrics:
- Average calculation time: [Time]
- Memory usage: [Usage]
- Error rate: [Rate]

Recommendations:
[Any recommendations for improvements]
```

### Success Criteria

**TDEE calculation is considered validated when:**
- [ ] All standard test cases pass (±1 calorie tolerance)
- [ ] Edge cases handled appropriately
- [ ] Goal-based adjustments are accurate
- [ ] Performance meets requirements (<1ms per calculation)
- [ ] Error handling is robust
- [ ] Integration tests pass
- [ ] Cross-platform consistency verified
- [ ] No regression issues found

### Maintenance Schedule

**Regular Testing:**
- Run core test cases after any formula changes
- Performance testing monthly
- Full regression testing quarterly
- Cross-platform testing before major releases

**Documentation Updates:**
- Update test cases when new features added
- Review expected results annually
- Update performance benchmarks as needed
- Maintain test result history

---

## Conclusion

This comprehensive test script ensures the TDEE calculation using the Mifflin-St Jeor equation is accurate, reliable, and robust. Regular execution of these tests maintains the integrity of the core health calculation functionality in the HealthYou application.

**Key Validation Points:**
1. Mathematical accuracy of BMR calculation
2. Correct application of activity level factors
3. Proper handling of gender differences
4. Goal-based calorie adjustments
5. Edge case and error handling
6. Performance and integration requirements

The TDEE calculation is fundamental to the HealthYou application's value proposition, making thorough testing essential for user trust and application success.