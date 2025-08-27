from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, User, Reward, Transaction

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'  # Change this in production!

# Initialize database
db.init_app(app)

# Create tables
with app.app_context():
    db.create_all()
    # Add sample rewards if none exist
    if Reward.query.count() == 0:
        sample_rewards = [
            Reward(name='$10 Gift Card', description='Use at any store', cost=1000, stock=50),
            Reward(name='Free Coffee', description='Any size', cost=500, stock=100),
            Reward(name='Movie Ticket', description='2D movie', cost=1500, stock=30),
            Reward(name='Airport Lounge Pass', description='1-day access', cost=2000, stock=20)
        ]
        db.session.bulk_save_objects(sample_rewards)
        db.session.commit()
    print("Database initialized!")

# API Routes
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'success': False, 'message': 'Username and password required'}), 400

        if User.query.filter_by(username=username).first():
            return jsonify({'success': False, 'message': 'Username already exists'}), 400

        new_user = User(username=username, password=password)
        db.session.add(new_user)
        db.session.commit()

        # Add welcome bonus transaction
        welcome_txn = Transaction(type='earn', points=1000, reason='Welcome Bonus', user_id=new_user.id)
        db.session.add(welcome_txn)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'User created successfully',
            'user': new_user.to_dict()
        })

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        user = User.query.filter_by(username=username, password=password).first()
        if user:
            return jsonify({
                'success': True,
                'message': 'Login successful',
                'user': user.to_dict()
            })
        else:
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/rewards', methods=['GET'])
def get_rewards():
    try:
        rewards = Reward.query.all()
        return jsonify({
            'success': True,
            'rewards': [reward.to_dict() for reward in rewards]
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/redeem', methods=['POST'])
def redeem_reward():
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        reward_id = data.get('reward_id')

        user = User.query.get(user_id)
        reward = Reward.query.get(reward_id)

        if not user or not reward:
            return jsonify({'success': False, 'message': 'User or reward not found'}), 404

        if user.points < reward.cost:
            return jsonify({'success': False, 'message': 'Not enough points'}), 400

        if reward.stock <= 0:
            return jsonify({'success': False, 'message': 'Reward out of stock'}), 400

        # Update user points and reward stock
        user.points -= reward.cost
        reward.stock -= 1

        # Record transaction
        transaction = Transaction(
            type='spend',
            points=reward.cost,
            reason=f'Redeemed: {reward.name}',
            user_id=user.id
        )
        db.session.add(transaction)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Reward redeemed successfully',
            'new_balance': user.points
        })

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try:
        user = User.query.get(user_id)
        if user:
            return jsonify({
                'success': True,
                'user': user.to_dict()
            })
        else:
            return jsonify({'success': False, 'message': 'User not found'}), 404
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)