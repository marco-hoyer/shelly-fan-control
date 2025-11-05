/**
 * From: https://github.com/ALLTERCO/shelly-script-examples/blob/main/ble-events-handler.js
 * The following example will show how to handle events from Shelly BLU devices what are emited from `ble-shelly-blu.js` example.
 * This script CAN'T be used standone for BLE events. You need the `ble-shelly-blu.js` example running in order to use this 
 * example for automations
 * 
 * The `CONFIG` object contains a scenes property which is an array of scene objects.
 * Each scene object consists of two properties: `conditions` and `action`. The `conditions` property
 * defines the conditions under which the scene should be triggered, and the `action`
 * property defines the function to be executed when the conditions are met.
 *
 * The `conditions` are defined as key-value pairs.
 * These keys correspond to specific data values received with the event.
 * The values associated with these keys can be either a direct value, an object specifying a comparison, or a function that
 * must return boolean value.
 * The `conditions` value supports various types: 
 * - key: value pair, where the key is fetched from the received data and must equal to the target value
 * - function that receives the current value and must return boolean
 * - object with `compare` and `value` keys:
 * Where `compare` supports the following methods: 
 * - "==" -> both values are the same
 * - "<" -> the current value is less than the target value
 * - ">" -> the current value is bigger than the target value
 * - "~=" -> the rounded value of both values are the same
 * - "!=" -> both values are different types
 * - "in" -> (supplied value must be array) the current value is IN the array
 * - "notin" -> (supplied value must be array) the current value is NOT IN the array
 *
 * The `action` property defines a function that receives event's data as an input. You can write custom code within this function to
 * perform specific actions.
 * 
 * Some examples can be seen bellow.
 *
 * Event name for the `ble-shelly-blu.js` example is `shelly-blu`.
 */

/****************** START CHANGE ******************/
let CONFIG = {
  //When set to true, debug messages will be logged to the console
  debug: true,
};
/****************** STOP CHANGE ******************/

// Logs the provided message with an optional prefix to the console
function logger(message, prefix) {
  //exit if the debug isn't enabled
  if (!CONFIG.debug) {
    return;
  }

  let finalText = "";

  //if the message is list loop over it
  if (Array.isArray(message)) {
    for (let i = 0; i < message.length; i++) {
      finalText = finalText + " " + JSON.stringify(message[i]);
    }
  } else {
    finalText = JSON.stringify(message);
  }

  //the prefix must be string
  if (typeof prefix !== "string") {
    prefix = "";
  } else {
    prefix = prefix + ":";
  }

  //log the result
  console.log(prefix, finalText);
}

let FanControl = {
    insideTemperature: Number,
    insideHumidity: Number,
    outsideTemperature: Number,
    outsideHumidity: Number,

  onNewData: function (data) {
    logger(["New data received", JSON.stringify(data)], "Info");
    if (data.address == "7c:c6:b6:80:5b:ab") {
      this.insideTemperature = data.temperature;
      this.insideHumidity = data.humidity
    };
    if (data.address == "andere-mac-adresse") {
      this.outsideTemperature = data.temperature;
      this.outsideHumidity = data.humidity
    };
  },

  // Event handler for handling events from the device
  eventHandler: function (eventData, fanControlObject) {
    let info = eventData.info;
    if (typeof info !== "object") {
      console.log("ERROR: ");
      logger("Can't find the info object", "Error");

      return;
    }

    if (typeof info.data === "object") {
      for (let key in info.data) {
        info[key] = info.data[key];
      }

      info.data = undefined;
    }

    fanControlObject.onNewData(info);
  },
  
  calculateAbsoluteHumidity: function (tempC, relHumidity) {
    // Berechne Sättigungsdampfdruck in hPa mit Magnus-Formel
    let pSat = 6.112 * Math.exp((17.67 * tempC) / (tempC + 243.5));
    // Berechnung absolute Luftfeuchtigkeit in g/m3
    let absHumidity = (relHumidity * pSat * 2.1674) / (tempC + 273.15);
    return absHumidity;
  },

  
  run: function (fanControlObject) {
    console.log("Temperature", fanControlObject.insideTemperature);
    console.log("Humidity", fanControlObject.insideHumidity);
    console.log("Absolute humidity", fanControlObject.calculateAbsoluteHumidity(fanControlObject.insideTemperature, fanControlObject.insideHumidity));
  }
  
};

function init() {
  Shelly.addEventHandler(FanControl.eventHandler, FanControl);
  Timer.set(10000, true, FanControl.run, FanControl);
  logger("FanControl successfully started", "Info");
}

init();
