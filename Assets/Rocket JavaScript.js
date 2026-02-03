// @input SceneObject rocketObject
// @input Component.Text multiplierText
// @input float flySpeed = 20.0
// @input float gravity = 15.0

var isTouching = false;
var multiplier = 1.0;
var maxY = 100; // prevents rocket from flying away forever

script.createEvent("TouchStartEvent").bind(function() {
    isTouching = true;
});

script.createEvent("TouchEndEvent").bind(function() {
    isTouching = false;
});

script.createEvent("UpdateEvent").bind(function() {
    if (!script.rocketObject) return;
    
    var transform = script.rocketObject.getTransform();
    var pos = transform.getLocalPosition();
    var dt = getDeltaTime();

    if (isTouching) {
        // Move Up
        pos.y += script.flySpeed * dt;
        multiplier += dt * 0.5; // Score goes up while flying
    } else {
        // Fall Down (Gravity)
        if (pos.y > 0) {
            pos.y -= script.gravity * dt;
        }
    }

    // Apply movement
    transform.setLocalPosition(pos);
    
    // Update Score UI
    if(script.multiplierText) {
        script.multiplierText.text = "" + multiplier.toFixed(2) + "x";
    }
});