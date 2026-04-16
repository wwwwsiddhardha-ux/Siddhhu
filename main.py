from flask import Flask, send_from_directory
from flask_cors import CORS
from config.db import init_db
from routes.auth import auth_bp
from routes.tasks import tasks_bp
import os

app = Flask(__name__, static_folder='static', template_folder='templates')
CORS(app)  # Allow cross-origin requests from frontend

# Register route blueprints
app.register_blueprint(auth_bp, url_prefix='/api')
app.register_blueprint(tasks_bp, url_prefix='/api')

# Serve frontend HTML pages
@app.route('/')
def index():
    return send_from_directory('templates', 'index.html')

@app.route('/dashboard')
def dashboard():
    return send_from_directory('templates', 'dashboard.html')

@app.errorhandler(404)
def not_found(e):
    return {"error": "Route not found"}, 404

@app.errorhandler(500)
def server_error(e):
    return {"error": "Internal server error"}, 500

if __name__ == '__main__':
    print("Initializing database...")
    init_db()
    print("Starting Flask server at http://localhost:5000")
    app.run(debug=True, port=5000)
