#!/bin/bash

echo "🧪 Testing AI CAD Generator API"
echo "================================"
echo ""

# Test 1: Health Check
echo "Test 1: Health Check"
echo "--------------------"
HEALTH=$(curl -s http://localhost:5000/api/health)
if [[ $HEALTH == *"ok"* ]]; then
    echo "✅ Backend is running"
    echo "Response: $HEALTH"
else
    echo "❌ Backend is not responding"
    echo "Response: $HEALTH"
    exit 1
fi
echo ""

# Test 2: Simple Generation (without refinement)
echo "Test 2: Simple Generation"
echo "-------------------------"
echo "Generating a simple red cube (this will take ~15-20 seconds)..."
echo ""

RESPONSE=$(curl -s -X POST http://localhost:5000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"description":"A simple red cube","enableRefinement":false}')

if [[ $RESPONSE == *"success"* ]]; then
    echo "✅ Generation successful"
    echo ""
    echo "Response preview:"
    echo "$RESPONSE" | head -c 500
    echo "..."
else
    echo "❌ Generation failed"
    echo ""
    echo "Error response:"
    echo "$RESPONSE"
    exit 1
fi
echo ""

echo "================================"
echo "✅ All tests passed!"
echo ""
echo "Your system is working correctly."
echo "Try generating models at: http://localhost:3000"
