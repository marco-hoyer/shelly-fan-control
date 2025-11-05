let CONFIG = {
  //When set to true, debug messages will be logged to the console
  debug: true,
};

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
