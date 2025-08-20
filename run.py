"""
Human Rights Portal - Application Runner
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import app after loading environment
try:
    from app import create_app
    app = create_app()
except ImportError:
    # Fallback to simple app if full app not available
    from flask import Flask, render_template, request, redirect, url_for, session
    from datetime import datetime
    import uuid
    
    app = Flask(__name__)
    app.secret_key = 'dev-secret-key-change-in-production'
    
    # In-memory storage for demo
    complaints = []
    
    @app.route('/')
    def index():
        return render_template('index.html')
    
    @app.route('/complaint', methods=['GET', 'POST'])
    def complaint():
        if request.method == 'POST':
            ref_num = f"HR-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
            
            complaint_data = {
                'reference_number': ref_num,
                'victim_name': request.form.get('victim_name', 'غير محدد'),
                'incident_date': request.form.get('incident_date'),
                'location': request.form.get('location'),
                'incident_details': request.form.get('incident_details'),
                'recipient': request.form.get('recipient'),
                'submission_date': datetime.now().isoformat()
            }
            
            complaints.append(complaint_data)
            session['reference_number'] = ref_num
            
            return redirect(url_for('success'))
        
        return render_template('complaint.html')
    
    @app.route('/success')
    def success():
        ref_num = session.get('reference_number')
        if ref_num:
            session.pop('reference_number', None)
            return render_template('success.html', reference_number=ref_num)
        return redirect(url_for('index'))

    @app.route('/about')
    def about():
        return render_template('about.html')


if __name__ == "__main__":
    debug = os.environ.get("FLASK_DEBUG", "1") == "1"
    port = int(os.environ.get("PORT", 5000))
    host = os.environ.get("HOST", "127.0.0.1")
    
    print("🛡️ بوابة حقوق الإنسان")
    print("=" * 40)
    print(f"📍 Running on: http://{host}:{port}")
    print(f"🔧 Debug mode: {debug}")
    print(f"📂 Project: Human Rights Portal")
    print("=" * 40)
    
    try:
        app.run(
            host=host,
            port=port,
            debug=debug,
            threaded=True
        )
    except Exception as e:
        print(f"❌ Error starting application: {e}")
        input("Press Enter to continue...")
