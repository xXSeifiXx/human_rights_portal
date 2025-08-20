// Human Rights Portal - Main JavaScript File

document.addEventListener('DOMContentLoaded', function() {
    // Character counter for incident details
    const incidentDetails = document.querySelector('textarea[name="incident_details"]');
    const charCount = document.getElementById('charCount');
    
    if (incidentDetails && charCount) {
        incidentDetails.addEventListener('input', function() {
            const count = this.value.length;
            charCount.textContent = count;
            
            // Change color based on character count
            if (count > 4500) {
                charCount.style.color = '#e74c3c';
            } else if (count > 4000) {
                charCount.style.color = '#f39c12';
            } else {
                charCount.style.color = '#7f8c8d';
            }
        });
        
        // Initial count
        charCount.textContent = incidentDetails.value.length;
    }
    
    // Form validation
    const complaintForm = document.getElementById('complaintForm');
    if (complaintForm) {
        complaintForm.addEventListener('submit', function(e) {
            if (!validateForm()) {
                e.preventDefault();
                return false;
            }
        });
    }
    
    // Auto-hide alerts
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            setTimeout(() => {
                alert.remove();
            }, 300);
        }, 5000);
    });
    
    // Smooth scrolling
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Set current date as default for incident date
    const incidentDateField = document.querySelector('input[name="incident_date"]');
    if (incidentDateField) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        incidentDateField.valueAsDate = yesterday;
    }
});

// Form validation function
function validateForm() {
    let isValid = true;
    const errors = [];
    
    // Check required fields
    const requiredFields = [
        { name: 'incident_date', label: 'تاريخ الحادث' },
        { name: 'location', label: 'مكان الحادث' },
        { name: 'incident_details', label: 'تفاصيل الحادث' },
        { name: 'recipient', label: 'الجهة المستلمة' }
    ];
    
    requiredFields.forEach(field => {
        const element = document.querySelector(`[name="${field.name}"]`);
        let value = '';
        
        if (element) {
            if (element.type === 'radio') {
                const checkedRadio = document.querySelector(`[name="${field.name}"]:checked`);
                value = checkedRadio ? checkedRadio.value : '';
            } else {
                value = element.value.trim();
            }
            
            if (!value) {
                errors.push(`${field.label} مطلوب`);
                isValid = false;
                highlightError(element);
            } else {
                clearError(element);
            }
        }
    });
    
    // Validate incident date (not in future)
    const incidentDate = document.querySelector('[name="incident_date"]');
    if (incidentDate && incidentDate.value) {
        const selectedDate = new Date(incidentDate.value);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        if (selectedDate > today) {
            errors.push('تاريخ الحادث لا يمكن أن يكون في المستقبل');
            isValid = false;
            highlightError(incidentDate);
        }
    }
    
    // Validate incident details length
    const incidentDetails = document.querySelector('[name="incident_details"]');
    if (incidentDetails && incidentDetails.value.trim()) {
        const length = incidentDetails.value.trim().length;
        if (length < 50) {
            errors.push('يرجى كتابة تفاصيل أكثر (على الأقل 50 حرف)');
            isValid = false;
            highlightError(incidentDetails);
        } else if (length > 5000) {
            errors.push('التفاصيل طويلة جداً (الحد الأقصى 5000 حرف)');
            isValid = false;
            highlightError(incidentDetails);
        }
    }
    
    // Validate email if provided
    const email = document.querySelector('[name="contact_email"]');
    if (email && email.value.trim()) {
        if (!isValidEmail(email.value.trim())) {
            errors.push('يرجى إدخال بريد إلكتروني صحيح');
            isValid = false;
            highlightError(email);
        }
    }
    
    // Show errors if any
    if (errors.length > 0) {
        alert('يرجى تصحيح الأخطاء التالية:\n\n' + errors.join('\n'));
    }
    
    return isValid;
}

// Helper functions
function highlightError(element) {
    element.style.borderColor = '#e74c3c';
    element.style.backgroundColor = '#fdf2f2';
}

function clearError(element) {
    element.style.borderColor = '';
    element.style.backgroundColor = '';
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Copy reference number function
function copyReference() {
    const referenceElement = document.getElementById('referenceNumber');
    if (referenceElement) {
        const referenceNumber = referenceElement.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(referenceNumber).then(function() {
                showCopySuccess();
            }).catch(function() {
                fallbackCopyTextToClipboard(referenceNumber);
            });
        } else {
            fallbackCopyTextToClipboard(referenceNumber);
        }
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showCopySuccess();
        } else {
            alert('فشل في نسخ رقم المرجع');
        }
    } catch (err) {
        alert('فشل في نسخ رقم المرجع');
    }
    
    document.body.removeChild(textArea);
}

function showCopySuccess() {
    const btn = document.getElementById('copyBtn');
    if (btn) {
        const originalText = btn.textContent;
        btn.textContent = '✅ تم النسخ';
        btn.style.backgroundColor = '#27ae60';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.backgroundColor = '';
        }, 2000);
    }
}

// Console security warning
console.log('%c🛡️ بوابة حقوق الإنسان', 'color: #2c3e50; font-size: 24px; font-weight: bold;');
console.log('%c⚠️ تحذير أمني', 'color: red; font-size: 16px; font-weight: bold;');
console.log('%cهذه وحة التحكم مخصصة للمطوين. لا تدخل أي كود هنا إلا إذا كنت تعرف ما تفعل.', 'color: orange; font-size: 14px;');
console.log('%cإذا طلب منك شخص نسخ ولصق كود هنا، فقد يكون محاولة احتيال.', 'color: red; font-size: 14px;');
