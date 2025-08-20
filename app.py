"""
Human Rights Portal - Simple Flask Application
For full-featured version, see the complete Flask app in other artifacts
"""
from flask import Flask, render_template, request, redirect, url_for, session
from datetime import datetime
import uuid
import os

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

# In-memory storage for demo (use database in production)
complaints = []

@app.route('/')
def index():
    """Homepage"""
    return render_template('index.html')

@app.route('/complaint', methods=['GET', 'POST'])
def complaint():
    """Complaint submission form"""
    if request.method == 'POST':
        # Generate reference number
        ref_num = f"HR-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
        
        # Validate required fields
        required_fields = ['incident_date', 'location', 'incident_details', 'recipient']
        for field in required_fields:
            if not request.form.get(field):
                return render_template('complaint.html', error=f"الحقل {field} مطلوب")
        
        # Store complaint data
        complaint_data = {
            'reference_number': ref_num,
            'victim_name': request.form.get('victim_name', 'غير محدد'),
            'incident_date': request.form.get('incident_date'),
            'location': request.form.get('location'),
            'perpetrators': request.form.get('perpetrators', 'غير محدد'),
            'violation_type': request.form.get('violation_type', 'غير محدد'),
            'incident_details': request.form.get('incident_details'),
            'evidence': request.form.get('evidence', 'لا توجد أدلة مذكورة'),
            'recipient': request.form.get('recipient'),
            'contact_email': request.form.get('contact_email', 'غير متوفر'),
            'submission_date': datetime.now().isoformat()
        }
        
        # Store in memory (in production: encrypt and save to database)
        complaints.append(complaint_data)
        session['reference_number'] = ref_num
        
        print(f"✅ New complaint submitted: {ref_num}")
        print(f"📍 Location: {complaint_data['location']}")
        print(f"📧 Recipient: {complaint_data['recipient']}")
        
        return redirect(url_for('success'))
    
    return render_template('complaint.html')

@app.route('/success')
def success():
    """Success page after complaint submission"""
    ref_num = session.get('reference_number')
    if ref_num:
        session.pop('reference_number', None)
        return render_template('success.html', reference_number=ref_num)
    return redirect(url_for('index'))

@app.route('/about')
def about():
    """About page"""
    return render_template('about.html')

@app.errorhandler(404)
def not_found(error):
    return render_template('error.html', 
                         error_code=404, 
                         error_message="الصفحة المطلوبة غير موجودة"), 404

@app.errorhandler(500)
def internal_error(error):
    return render_template('error.html', 
                         error_code=500, 
                         error_message="حدث خطأ في الخادم"), 500

if __name__ == '__main__':
    app.run(debug=True)
