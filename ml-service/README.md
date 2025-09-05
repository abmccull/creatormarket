# Creator-Brand ML Matching Service

AI-powered matching engine for the Creator-Brand Equity Partnership Marketplace. This service provides semantic analysis, audience fit scoring, and ROI prediction for creator-brand partnerships.

## Features

- **Semantic Content Analysis**: Uses sentence transformers to analyze content alignment between creators and brands
- **Audience Fit Scoring**: Matches creator demographics with brand target customers
- **ROI Prediction**: ML-powered prediction of partnership success and ROI potential
- **Real-time Matching**: Fast API for swipe interface matching
- **Batch Processing**: Efficient discovery feed generation and large-scale matching
- **Caching Layer**: Redis-based caching for performance optimization
- **Monitoring**: Comprehensive Prometheus metrics and logging

## Architecture

```
┌─────────────────┐    ┌───────────────────┐    ┌─────────────────┐
│   FastAPI App   │    │  Matching Engine  │    │  Cache Service  │
│                 │    │                   │    │    (Redis)      │
│  • REST APIs    │◄──►│  • Semantic AI    │◄──►│                 │
│  • Health       │    │  • Audience Fit   │    │  • Match Scores │
│  • Metrics      │    │  • ROI Prediction │    │  • Profiles     │
└─────────────────┘    └───────────────────┘    └─────────────────┘
         ▲                        ▲
         │                        │
         ▼                        ▼
┌─────────────────┐    ┌───────────────────┐
│ Backend Client  │    │ Batch Processor   │
│                 │    │                   │
│ • Profile Sync  │    │ • Discovery Feeds │
│ • Data Fetch    │    │ • Cache Warming   │
│ • Integration   │    │ • Full Matching   │
└─────────────────┘    └───────────────────┘
```

## API Endpoints

### Core Matching

- `POST /api/v1/match/score` - Calculate match score between creator and brand
- `POST /api/v1/match/batch` - Generate batch recommendations  
- `GET /api/v1/recommendations/{user_id}` - Get personalized recommendations

### Analytics

- `GET /api/v1/analytics/match-quality` - Match quality metrics
- `GET /api/v1/analytics/model-performance` - ML model performance

### Cache Management

- `POST /api/v1/cache/warm` - Warm cache for users
- `DELETE /api/v1/cache/clear` - Clear cache

### Model Management

- `POST /api/v1/model/retrain` - Trigger model retraining

### Health & Monitoring

- `GET /health` - Service health check
- `GET /metrics` - Prometheus metrics

## Installation

### Prerequisites

- Python 3.11+
- Redis 6.0+
- PostgreSQL 15+ (for backend integration)

### Local Development

1. **Clone and Setup**
   ```bash
   cd /Users/abmccull/Desktop/creatormarket/ml-service
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\\Scripts\\activate
   pip install -r requirements.txt
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Dependencies**
   ```bash
   # Start Redis
   redis-server
   ```

4. **Run Service**
   ```bash
   # Development mode
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
   
   # Or use the run script
   python app/main.py
   ```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Production build
docker build --target production -t ml-matching-service .
docker run -p 8001:8001 ml-matching-service
```

## Configuration

Key environment variables:

```bash
# Service
SERVICE_NAME=ml-matching-service
DEBUG=false
PORT=8001

# Redis Cache  
REDIS_HOST=localhost
REDIS_PORT=6379
CACHE_TTL_SECONDS=3600

# Backend Integration
BACKEND_SERVICE_URL=http://localhost:3000
ML_SERVICE_API_KEY=your-api-key

# ML Models
SENTENCE_TRANSFORMER_MODEL=all-MiniLM-L6-v2
AUDIENCE_FIT_WEIGHT=0.4
CONTENT_ALIGNMENT_WEIGHT=0.3
ROI_POTENTIAL_WEIGHT=0.3

# Performance
BATCH_SIZE=50
MAX_CONCURRENT_REQUESTS=100
```

## Matching Algorithm

### 1. Audience Fit (40% weight)
- **Age Demographics**: Matches creator audience age distribution with brand ICP
- **Gender Demographics**: Aligns audience gender breakdown with target customers  
- **Geographic Distribution**: Compares audience locations with brand target markets

### 2. Content Alignment (30% weight)
- **Semantic Similarity**: Uses sentence transformers to analyze content-brand alignment
- **Category Overlap**: Matches creator content categories with brand interests
- **Industry Alignment**: Checks if brand industry aligns with creator preferences

### 3. ROI Potential (30% weight)
- **Conversion Rate Prediction**: ML model predicting partnership conversion rates
- **Revenue Impact**: Estimated revenue impact based on audience size and engagement
- **Brand Awareness Lift**: Predicted increase in brand awareness
- **Risk Assessment**: Success probability and risk factors

### Output
- **Overall Score**: 0-100% weighted combination of all factors
- **Detailed Breakdown**: Component scores and explanations
- **Confidence Level**: Model confidence in the prediction
- **Recommendation Reasons**: Human-readable explanations

## Integration with Backend

The ML service integrates with the main Node.js backend through:

1. **Profile Synchronization**: Fetches creator/brand profiles via REST API
2. **Match Score Storage**: Stores calculated scores for analytics
3. **Interaction Logging**: Logs user interactions for model training
4. **Batch Data Exchange**: Handles large-scale operations efficiently

### Backend API Requirements

The backend should provide these endpoints:

```
GET /api/creators/{id}           - Get creator profile
GET /api/brands/{id}             - Get brand profile  
GET /api/creators                - List creators with filters
GET /api/brands                  - List brands with filters
POST /api/matches/scores         - Store match scores
POST /api/matches/interactions   - Log user interactions
```

## Caching Strategy

### Cache Keys
- `match_score:{creator_id}:{brand_id}` - Individual match scores
- `creator_profile:{creator_id}` - Creator profiles
- `brand_profile:{brand_id}` - Brand profiles
- `batch_recs:{user_id}:{type}` - Batch recommendations
- `embedding:{type}:{hash}` - Semantic embeddings

### Cache TTL
- Match Scores: 1 hour
- Profiles: 1 hour  
- Batch Recommendations: 30 minutes
- Embeddings: 2 hours

## Performance Monitoring

### Prometheus Metrics
- `ml_service_requests_total` - Total requests by endpoint/status
- `ml_service_match_calculations_total` - Match calculations by type
- `ml_service_cache_operations_total` - Cache hit/miss rates
- `ml_service_model_inference_duration_seconds` - Model performance
- `ml_service_batch_jobs_total` - Batch processing metrics

### Logging
- Structured JSON logging with request context
- Performance timing for all operations
- Error tracking with stack traces
- Model inference and accuracy logging

## Batch Processing

### Discovery Feed Generation
Generates personalized discovery feeds for users:
```bash
curl -X POST "http://localhost:8001/api/v1/batch" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_id": "creator123",
    "user_type": "creator", 
    "limit": 100
  }'
```

### Cache Warming
Pre-calculates match scores for better performance:
```bash
curl -X POST "http://localhost:8001/api/v1/cache/warm" \\
  -H "Authorization: Bearer your-api-key" \\
  -d '{"user_ids": ["user1", "user2"]}'
```

## Development

### Testing
```bash
# Install test dependencies
pip install pytest pytest-asyncio pytest-mock

# Run tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=app --cov=models --cov=services
```

### Code Quality
```bash
# Format code
black app/ models/ services/ utils/

# Sort imports
isort app/ models/ services/ utils/

# Type checking
mypy app/
```

### Mock Data
The service includes mock data generators for development:
```python
# Create mock profiles for testing
from services.matching_service import MatchingService

service = MatchingService(cache_service)
creator = service.create_mock_creator()
brand = service.create_mock_brand()
```

## Production Deployment

### Infrastructure Requirements
- **CPU**: 4+ cores recommended
- **Memory**: 8GB+ RAM (ML models are memory-intensive)
- **Storage**: 10GB+ for logs and model files
- **Network**: Low latency connection to backend service

### Scaling Considerations
- Horizontal scaling through multiple instances
- Load balancing across ML service replicas
- Shared Redis cache for consistency
- Database connection pooling
- Model loading optimization

### Security
- API key authentication for all endpoints
- TLS encryption for all communications
- Secure secrets management
- Network isolation and firewalls
- Regular security updates

## Troubleshooting

### Common Issues

1. **High Memory Usage**: ML models are memory-intensive. Monitor usage and consider model optimization.

2. **Cache Misses**: Check Redis connection and TTL settings. Monitor cache hit rates.

3. **Slow Responses**: Review batch sizes, enable caching, check backend API performance.

4. **Model Errors**: Verify model files and dependencies. Check logs for specific errors.

### Debugging
```bash
# Check service health
curl http://localhost:8001/health

# View metrics
curl http://localhost:8001/metrics

# Check logs
tail -f logs/ml-service-$(date +%Y%m%d).log

# Test API endpoints
curl -X POST http://localhost:8001/api/v1/dev/test-match \\
  -H "Content-Type: application/json"
```

## Contributing

1. Follow the existing code structure and patterns
2. Add comprehensive tests for new features
3. Update documentation for API changes
4. Follow Python PEP 8 style guidelines
5. Add proper error handling and logging

## License

This ML matching service is part of the Creator-Brand Equity Partnership Marketplace platform.