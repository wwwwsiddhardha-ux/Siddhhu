from flask import Blueprint, request, jsonify
from models.user import User
from config.auth import create_token
import pymysql

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip()
    password = data.get('password') or ''

    if not all([username, email, password]):
        return jsonify({"error": "All fields are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        user = User.create(username, email, password)
        token = create_token(user['id'], user['username'])
        return jsonify({"message": "Account created!", "token": token, "username": username}), 201
    except pymysql.err.IntegrityError:
        return jsonify({"error": "Username or email already exists"}), 409

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = (data.get('email') or '').strip()
    password = data.get('password') or ''

    if not all([email, password]):
        return jsonify({"error": "Email and password required"}), 400

    user = User.find_by_email(email)
    if not user or not User.verify_password(password, user['password_hash']):
        return jsonify({"error": "Invalid email or password"}), 401

    token = create_token(user['id'], user['username'])
    return jsonify({"message": "Login successful!", "token": token, "username": user['username']}), 200

@auth_bp.route('/logout', methods=['POST'])
def logout():
    # JWT is stateless — client just deletes the token
    return jsonify({"message": "Logged out successfully"}), 200
