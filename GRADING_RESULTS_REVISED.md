# Grading Results - Exercise 5: Express Chatroom

## Student Information
**Student Name:** Noam Mazouz & Ofeck Cohen  
**Student IDs:** 207508219, 318750882  
**Emails:** noammaz@edu.jmc.ac.il, ofekcoh@edu.jmc.ac.il  
**Team:** Yes

---

## Final Grade: 99/100 (A)

---

## Penalties Applied

| Penalty Code | Points | Description |
|--------------|--------|-------------|
| `jsInHTML` | -0.5 | Inline JS event handler in `register.ejs` line 42: `oninput="this.value = this.value.toLowerCase()"` — should use external JS with `addEventListener` |
| `spinner` | -0.5 | No loading indicator during polling intervals or async fetch operations in chatroom |

**Total Deductions:** -1 point

---

## Detailed Analysis

### ✅ EXCELLENT Password Security

bcrypt with beforeCreate hook and comprehensive documentation:
```javascript
/**
 * User model representing a registered user in the system.
 * Includes automatic password hashing and data sanitization.
 */
```

### ✅ EXCELLENT JSDoc Documentation

Outstanding documentation throughout all files.

### ✅ EXCELLENT Model Validation

Comprehensive validation with bcrypt max length consideration:
```javascript
password: {
    validate: {
        len: { args: [1, 72], msg: 'Password must be between 1 and 72 characters' }
    }
}
```

### ✅ Good Features

- connect-flash for messages
- dotenv for configuration
- Proper MVC structure

---

## Final Comments

**Outstanding submission** with exceptional quality across all areas:

**Key Strengths:**
- ✅ **Excellent password security** - bcrypt with beforeCreate hook
- ✅ **Outstanding JSDoc documentation** - Comprehensive comments throughout all files
- ✅ **Excellent model validation** - Including bcrypt max length consideration (72 chars)
- ✅ **Professional features** - connect-flash for messages, dotenv for configuration
- ✅ **Proper MVC structure** - Clean separation of concerns

This submission demonstrates mastery of all course requirements and best practices.

**Grade: 99/100 (A)**

