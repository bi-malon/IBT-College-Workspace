# Module graph

## Hand-drawn (from every `imports: [...]` array)
![hand-drawn module graph](./module-graph-handdrawn.jpg)   <!-- photograph it and commit as docs/module-graph-handdrawn.jpg -->

## Target shape
```
AppModule
|-- ConfigModule / LoggerModule / ThrottlerModule / BullModule   (global)
|-- CommonModule          storage, mail, ai, policies
|-- UsersModule           exports UsersService
|-- AuthModule            imports Users, Common
|-- RestaurantsModule     imports Common
|-- OrdersModule          imports Restaurants, Common
|-- NotificationsModule   imports Common
`-- JobsModule            imports Notifications, Common
```
Arrows point one way. Nothing points back up.

## Tool check
```
npx madge --extensions ts --circular src/
npx madge --extensions ts --image docs/module-graph-madge.svg src/
```
Differences between my drawing and madge: ___ (the tool is right)
Circular imports found: ___
