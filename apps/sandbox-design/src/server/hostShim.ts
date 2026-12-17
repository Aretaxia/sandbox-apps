import * as Context from "effect/Context";
import * as Layer from "effect/Layer";

export const Platform = Context.Service<typeof process.platform>("t3/shared/HostProcess/Platform");
export const PlatformLayer = Layer.succeed(Platform, process.platform);
