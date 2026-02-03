// @input SceneObject rocketObject
// @input Component.Text multiplierText
// @input Component.Text balanceText
// @input SceneObject betButton
// @input SceneObject cashoutButton
// @input Component.ScriptComponent leaderboard

// 1) Set 100 points by default
var balance = 100; 
var currentBet = 10; 
var multiplier = 1.0;
var gameState = "WAITING"; // WAITING, FLYING
var crashThreshold = 0;
var initialPos;
var maxHeight = 40.0; // 4) Prevents rocket from leaving the screen

function init() {
    if (!script.rocketObject) return;
    initialPos = script.rocketObject.getTransform().getLocalPosition();
    
    // Ensure UI is correct at start
    script.cashoutButton.enabled = false;
    script.betButton.enabled = true;
    updateUI();
}

// 2) Bet Button Logic
function startFlight() {
    if (balance < currentBet) {
        print("Insufficient funds!");
        return;
    }
    
    balance -= currentBet;
    multiplier = 1.0;
    gameState = "FLYING";
    
    // 3) Dynamic Blast Range: Randomly pick a multiplier between 1.1 and 7.0
    crashThreshold = 1.1 + (Math.random() * 5.9); 
    
    script.betButton.enabled = false;
    script.cashoutButton.enabled = true;
    updateUI();
}

// 2) Cashout Button Logic
function cashOut() {
    if (gameState !== "FLYING") return;
    
    var winnings = currentBet * multiplier;
    balance += winnings;
    
    // Submit score to Leaderboard
    if(script.leaderboard) {
        script.leaderboard.submitScore(Math.floor(balance));
    }
    
    resetRound();
}

function resetRound() {
    gameState = "WAITING";
    script.betButton.enabled = true;
    script.cashoutButton.enabled = false;
    
    // Move rocket back to start
    script.rocketObject.getTransform().setLocalPosition(initialPos);
    updateUI();
}

// Unified Tap Logic to handle button hits
script.createEvent("TapEvent").bind(function(e) {
    if (gameState === "WAITING") {
        startFlight();
    } else if (gameState === "FLYING") {
        // If the user taps while flying, they cash out
        cashOut();
    }
});

script.createEvent("UpdateEvent").bind(function() {
    if (gameState !== "FLYING") return;

    var dt = getDeltaTime();
    
    // Multiplier goes up faster as time passes
    multiplier += dt * (0.3 + (multiplier * 0.1));

    var transform = script.rocketObject.getTransform();
    var pos = transform.getLocalPosition();
    
    // 4) Stop at top of screen and wait
    if (pos.y < maxHeight) {
        pos.y += 18 * dt; // Ascent speed
        transform.setLocalPosition(pos);
    }

    // 3) Random Blast Trigger
    if (multiplier >= crashThreshold) {
        print("BOOM! Rocket Blasted at " + multiplier.toFixed(2));
        multiplier = 0.0; // Reset multiplier on crash (loss)
        resetRound();
    }

    updateUI();
});

function updateUI() {
    if (script.multiplierText) {
        script.multiplierText.text = multiplier.toFixed(2) + "x";
    }
    if (script.balanceText) {
        script.balanceText.text = "Points: " + Math.floor(balance);
    }
}

init();