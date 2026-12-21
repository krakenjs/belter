/* @flow */

import { ZalgoPromise } from "@krakenjs/zalgo-promise/src";

import { eventEmitter } from "../../../src";

describe("eventEmitter cases", () => {
  it("should pass the trigger arguments to a once handler", () => {
    const emitter = eventEmitter();
    let received;

    emitter.once("resize", (...args) => {
      received = args;
    });

    return emitter.trigger("resize", { width: 10 }, "foo").then(() => {
      const result = JSON.stringify(received);
      const expected = JSON.stringify([{ width: 10 }, "foo"]);

      if (result !== expected) {
        throw new Error(
          `Expected once handler to get ${expected}, got ${result}`
        );
      }
    });
  });

  it("should wait for a promise returned by a once handler", () => {
    const emitter = eventEmitter();
    let resolved = false;

    emitter.once("render", () => {
      return ZalgoPromise.delay(10).then(() => {
        resolved = true;
      });
    });

    return emitter.trigger("render").then(() => {
      if (!resolved) {
        throw new Error(`Expected trigger to wait for the once handler`);
      }
    });
  });

  it("should call every once handler registered for an event", () => {
    const emitter = eventEmitter();
    const calls = [];

    emitter.once("render", () => {
      calls.push("first");
    });
    emitter.once("render", () => {
      calls.push("second");
    });
    emitter.on("render", () => {
      calls.push("third");
    });

    return emitter
      .trigger("render")
      .then(() => emitter.trigger("render"))
      .then(() => {
        const result = calls.join(",");
        const expected = "first,second,third,third";

        if (result !== expected) {
          throw new Error(`Expected calls ${expected}, got ${result}`);
        }
      });
  });
});
