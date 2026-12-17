---
title: "Swift 初见"
description: "Swift 语言入门基础笔记：常量与变量、类型标注、数值类型转换、类型别名以及元组（Tuples）的基本用法。"
pubDate: 2017-01-31
tags: ["Swift", "iOS", "语言基础"]
category: "iOS 开发"
migratedFrom: "lq9869.github.io"
---

> 本文迁移自 2017 年旧博客 [`lq9869.github.io`](https://github.com/maxluqing/lq9869.github.io)。

通常说，编程语言教程中的第一个程序应该在屏幕上打印 `“Hello, world”`。在 Swift 中，只需要一行代码即可实现：

```swift
print("Hello, world!")
```

## 1. 常量和变量

常量的值一旦设定就不能改变，而变量的值可以随意更改。

### 1.1 声明常量和变量

用 `let` 来声明常量，用 `var` 来声明变量：

```swift
let a = 10 // Int 类型的常量
var b = 5  // Int 类型的变量
let isFirst = true  // Bool 类型
let isSecond = false
var x = 0.0, y = 0.0, z = 0.0 // 在一行中声明多个变量，用逗号隔开
```

初始化常量或者变量的时候，如果所赋的值类型已知，Swift 就会自动触发**类型推断（Type Inference）**。

### 1.2 类型标注

当你声明常量或者变量的时候，可以显式加上类型标注（Type Annotation），说明常量或变量中要存储的值的类型：

```swift
var testString: String = "test string"

// 在一行中定义多个同样类型的变量，用逗号分割，并在最后一个变量名之后添加类型标注
var red, green, blue: Double
```

### 1.3 数值型类型转换

在 Swift 中，整数和浮点数的运算转换必须显式指定类型：

```swift
// 整数和浮点数互转
let a = 10
let b = 15.9
let c = Double(a) + b  // c 等于 25.9
let d = Int(b)         // d 等于 15，小数部分会被直接截断

// 字符串和 Int 互转
var strTest = "112"
let temp = Int(strTest) // temp 是 Optional(112)

var strTest1 = "我是字符串"
let temp1 = Int(strTest1) // temp1 类型为可选（Optional）的 Int?，值为 nil
```

### 1.4 类型别名

类型别名（Type Aliases）就是给现有类型定义另一个更具可读性的名字：

```swift
typealias MYInt = Int
var x: MYInt = 5
```

### 1.5 元组（Tuples）

元组把多个值组合成一个复合值。元组内的值可以是任意类型，并不要求彼此类型相同：

```swift
let ageAndName = (24, "Jack")
// ageAndName 的类型是 (Int, String)
```

你可以将一个元组的内容分解（Decompose）成单独的常量和变量来使用：

```swift
let (age, name) = ageAndName
print("the age is \(age)")   // 24
print("the name is \(name)") // Jack

// 如果只需要其中一部分元组值，可以把要忽略的部分用下划线 (_) 标记
let (justAge, _) = ageAndName
```

除了分解之外，还可以使用下标或者在定义元组时为元素命名：

```swift
// 使用下标访问
print("the age is \(ageAndName.0)")
print("the age is \(ageAndName.1)")

// 定义元组时给元素添加命名
let nameAndSex = (nameW: "Jan", sex: "woman")
print("the name is \(nameAndSex.nameW), sex is: \(nameAndSex.sex)")
```
