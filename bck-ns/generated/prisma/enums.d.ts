export declare const TaskStatus: {
    readonly red: "red";
    readonly yellow: "yellow";
    readonly green: "green";
};
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];
