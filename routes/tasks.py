from flask import Blueprint, request, jsonify
from models.task import Task
from config.auth import token_required

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('/tasks', methods=['GET'])
@token_required
def get_tasks():
    tasks = Task.get_all(request.user_id)
    # Convert datetime objects to strings for JSON serialization
    for t in tasks:
        t['created_at'] = str(t['created_at'])
        t['updated_at'] = str(t['updated_at'])
    return jsonify(tasks), 200

@tasks_bp.route('/tasks', methods=['POST'])
@token_required
def create_task():
    data = request.get_json()
    title = (data.get('title') or '').strip()
    if not title:
        return jsonify({"error": "Title is required"}), 400

    task = Task.create(
        user_id=request.user_id,
        title=title,
        description=data.get('description', ''),
        priority=data.get('priority', 'medium')
    )
    task['created_at'] = str(task['created_at'])
    task['updated_at'] = str(task['updated_at'])
    return jsonify(task), 201

@tasks_bp.route('/tasks/<int:task_id>', methods=['PUT'])
@token_required
def update_task(task_id):
    data = request.get_json()
    task = Task.update(task_id, request.user_id, data)
    if not task:
        return jsonify({"error": "Task not found"}), 404
    task['created_at'] = str(task['created_at'])
    task['updated_at'] = str(task['updated_at'])
    return jsonify(task), 200

@tasks_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
@token_required
def delete_task(task_id):
    deleted = Task.delete(task_id, request.user_id)
    if not deleted:
        return jsonify({"error": "Task not found"}), 404
    return jsonify({"message": "Task deleted"}), 200
