const gpuKnowledge = {
  prerequisites: 'Basic familiarity with programming and computer systems. No CUDA experience or physical GPU is required.',
  learningObjectives: {
    'Inside a GPU Architecture': ['Identify the main compute, memory, and communication parts of a GPU.', 'Explain why the GPU must keep its compute units supplied with data.'],
    'Ampere, Ada, Hopper & Blackwell': ['Distinguish architecture families from exact GPU products.', 'Compare model-specific features instead of assuming a family-wide capability.'],
    'CUDA Cores: General-Purpose GPU Execution': ['Describe the role of CUDA arithmetic resources in an SM.', 'Identify scheduling, memory, and occupancy factors that affect realized throughput.'],
    'Tensor Cores: Matrix Operations & Precision': ['Describe the matrix operations Tensor Cores accelerate.', 'Check whether operation, layout, precision, and hardware support align.'],
    'From Grid to SM': ['Trace a CUDA launch from grid to block to SM.', 'Explain how resources constrain concurrent block residency.'],
    'Warps, Threads & Occupancy': ['Explain how threads are grouped into 32-thread warps.', 'Describe how divergence and resource limits affect execution efficiency.'],
    'Registers, Shared Memory & Caches': ['Distinguish thread-private registers from block-shared memory and caches.', 'Explain how on-chip resource use affects occupancy and spills.'],
    'Global Memory, HBM & Data Movement': ['Trace global-memory traffic through caches toward SMs.', 'Explain how coalescing and reuse affect achieved bandwidth.'],
    'Reading Compute Capability': ['Interpret Compute Capability as a hardware feature identifier.', 'Find the supported capability for an exact GPU model.'],
    'Compile Targets & Runtime Compatibility': ['Distinguish native machine code from PTX.', 'Explain how build targets and runtime compatibility affect kernel loading.'],
    'Inference Runtimes & GPU APIs': ['Distinguish serving frameworks, inference runtimes, libraries, and GPU APIs.', 'Trace a runtime-specific path from model-serving software to a compatible backend and device.'],
    'Compute-Bound vs Memory-Bound Workloads': ['Calculate arithmetic intensity from operations and bytes moved.', 'Use measurements to identify a workload’s limiting resource.'],
    'Roofline: Bandwidth & Compute Ceilings': ['Calculate the idealized Roofline performance bound.', 'Interpret the ridge point and compare measured throughput with the ceilings.']
  },
  chapters: [
    'GPU Architectures: Ampere, Ada, Hopper & Blackwell',
    'CUDA Cores & Tensor Cores',
    'SMs, Warps & Threads',
    'GPU Memory Hierarchy',
    'Compute Capability',
    'Memory Bandwidth & Compute Throughput'
  ],
  topics: [
    {
      chapter: 'GPU Architectures: Ampere, Ada, Hopper & Blackwell',
      title: 'Inside a GPU Architecture',
      level: 'Beginner',
      summary: 'Read a GPU as a system of compute units, memory, and communication paths rather than as one large processor.',
      points: [
        'A GPU integrates many Streaming Multiprocessors (SMs), specialized execution units, caches, and external device memory.',
        'The SM is a repeating compute building block; the number and exact design of SMs vary by GPU model and architecture.',
        'Data paths between memory, SMs, and other GPUs can constrain a workload even when arithmetic units are available.'
      ],
      example: 'GPU package → SM array ↔ cache and memory controllers',
      failure: 'Counting only compute units misses bottlenecks from memory capacity, bandwidth, or communication between parts of the system.',
      decision: 'Use the exact GPU model’s architecture documentation and workload measurements to understand its compute, memory, and interconnect balance.',
      insight: 'A GPU is a parallel system: execution units only help when data and work can reach them efficiently.',
      quiz: {question: 'A kernel has plenty of arithmetic work, but its SMs often wait for data. What should you investigate first?', options: ['Memory capacity, bandwidth, and data paths', 'Only the number of CUDA cores', 'The GPU product name'], answer: 0, correct: 'Correct: compute needs a reliable path to its data.', incorrect: 'Look beyond compute-unit counts: the memory and communication paths may be limiting the work.'}
    },
    {
      chapter: 'GPU Architectures: Ampere, Ada, Hopper & Blackwell',
      title: 'Ampere, Ada, Hopper & Blackwell',
      level: 'Intermediate',
      summary: 'Compare four NVIDIA architecture families by their capabilities while keeping product-level variation in view.',
      points: [
        'Ampere A100 introduced third-generation Tensor Cores and Multi-Instance GPU (MIG) partitioning on supported data-center products.',
        'Ada GPUs add fourth-generation Tensor Cores; Hopper H100 adds fourth-generation Tensor Cores, FP8, and a Tensor Memory Accelerator.',
        'Blackwell adds fifth-generation Tensor Cores and FP4 support on supported products. One architecture family can include multiple GPU models and feature sets.'
      ],
      example: 'A100 / Ampere → H100 / Hopper → B200 / Blackwell',
      failure: 'Treating an architecture name as a complete hardware specification can hide differences in supported features, memory, and Compute Capability.',
      decision: 'Compare the exact GPU model, Compute Capability, memory, supported data types, and workload benchmarks before choosing a device.',
      insight: 'Architecture generations describe design families; a GPU model is the product whose exact capabilities determine software behavior.',
      quiz: {question: 'What should you verify before relying on a GPU architecture feature?', options: ['The exact GPU model and its supported capabilities', 'Only the year the architecture launched', 'That the product uses a newer marketing name'], answer: 0, correct: 'Correct: the model-level specification determines the actual support.', incorrect: 'Architecture names group products. Check the exact model and its documented features.'}
    },
    {
      chapter: 'CUDA Cores & Tensor Cores',
      title: 'CUDA Cores: General-Purpose GPU Execution',
      level: 'Intermediate',
      summary: 'See how CUDA threads execute general arithmetic and why CUDA-core counts are only one part of performance.',
      points: [
        'CUDA Cores are arithmetic execution resources within an SM; they execute operations from scheduled thread instructions.',
        'A warp’s instruction is executed across its participating lanes, with throughput depending on instruction type and available pipelines.',
        'Register pressure, occupancy, branching, and memory access can limit a kernel before arithmetic throughput does.'
      ],
      example: 'thread instruction → warp lanes → CUDA execution pipelines',
      failure: 'A large CUDA-core count does not guarantee a fast kernel when the work is serialized, memory-bound, or poorly scheduled.',
      decision: 'Profile the kernel and identify instruction throughput, occupancy, and memory behavior before drawing conclusions from core counts.',
      insight: 'CUDA cores are the general-purpose arithmetic path, but realized throughput depends on how the kernel uses the whole SM.',
      quiz: {question: 'Which statement best describes CUDA cores?', options: ['General arithmetic execution resources within SMs', 'A synonym for Tensor Cores', 'A measure of device-memory capacity'], answer: 0, correct: 'Correct: CUDA cores support general-purpose thread arithmetic within the SM.', incorrect: 'CUDA cores are general arithmetic resources. Tensor Cores and memory capacity are different.'}
    },
    {
      chapter: 'CUDA Cores & Tensor Cores',
      title: 'Tensor Cores: Matrix Operations & Precision',
      level: 'Intermediate',
      summary: 'Understand Tensor Cores as specialized matrix multiply-accumulate hardware and learn when a workload can use it.',
      points: [
        'Tensor Cores accelerate matrix multiply-accumulate operations for supported data types and tile shapes.',
        'Libraries and compilers select Tensor Core instructions when the operation, layout, precision, and hardware support align.',
        'Precision choices affect speed, numerical behavior, and supported throughput; peak rates are not interchangeable across formats.'
      ],
      example: 'matrix tiles → Tensor Core MMA → accumulated output tile',
      failure: 'A matrix-shaped problem may still miss the Tensor Core path when its layout, dimensions, precision, or software implementation is unsupported.',
      decision: 'Use supported library paths and precision modes, validate numerical quality, and verify Tensor Core utilization with a profiler.',
      insight: 'Tensor Cores are specialized engines: data type and operation determine whether they can accelerate the work.',
      quiz: {question: 'When is a matrix operation most likely to benefit from Tensor Cores?', options: ['When operation, data type, layout, and hardware are supported', 'Whenever the input is stored in global memory', 'Whenever the GPU has a high CUDA-core count'], answer: 0, correct: 'Correct: the operation and its representation must match a supported Tensor Core path.', incorrect: 'Matrix shape alone is not enough; check operation, precision, layout, and device support.'}
    },
    {
      chapter: 'SMs, Warps & Threads',
      title: 'From Grid to SM',
      level: 'Beginner',
      summary: 'Trace a CUDA kernel launch from its grid of blocks to the SMs that execute them.',
      points: [
        'A kernel launch creates a grid containing one or more thread blocks.',
        'The GPU scheduler assigns each resident block to one SM; separate blocks can run on different SMs.',
        'An SM can host multiple blocks when register, shared-memory, and hardware limits allow.'
      ],
      example: 'grid → block 0 / block 1 → available SMs',
      failure: 'A launch with too few blocks cannot expose enough independent work to occupy the GPU, while resource-heavy blocks can reduce concurrent residency.',
      decision: 'Choose grid size to expose enough parallel blocks and measure per-SM activity and resource limits on the target GPU.',
      insight: 'Blocks are the unit placed on SMs; the grid-to-SM mapping is dynamic and constrained by available resources.',
      quiz: {question: 'Where is a CUDA thread block scheduled while it is resident?', options: ['On one Streaming Multiprocessor (SM)', 'Simultaneously across every SM', 'Directly inside global memory'], answer: 0, correct: 'Correct: one resident block runs on one SM; other blocks may run elsewhere.', incorrect: 'Blocks are assigned to individual SMs while resident; separate blocks can be scheduled on different SMs.'}
    },
    {
      chapter: 'SMs, Warps & Threads',
      title: 'Warps, Threads & Occupancy',
      level: 'Intermediate',
      summary: 'Connect CUDA threads to NVIDIA’s 32-thread warp execution groups and understand occupancy tradeoffs.',
      points: [
        'A CUDA thread has its own logical execution state; NVIDIA GPUs group 32 threads into a warp.',
        'The SM schedules resident warps to hide latency when other warps wait on memory or dependencies.',
        'Registers, shared memory, and block size affect how many warps can reside on an SM; divergence can make lanes inactive.'
      ],
      example: 'one warp = 32 lanes · active lanes depend on branch and workload',
      failure: 'Maximizing occupancy alone can hurt performance if it increases spills or reduces data reuse; divergent branches may leave lanes idle.',
      decision: 'Tune for the kernel’s bottleneck, inspect active lanes and occupancy, and compare measured performance rather than optimizing one metric.',
      insight: 'Occupancy is a resource constraint and latency-hiding opportunity—not a performance score by itself.',
      quiz: {question: 'What does a warp contain on NVIDIA GPUs?', options: ['32 threads', 'One thread per SM', 'A variable number of GPU models'], answer: 0, correct: 'Correct: NVIDIA warp execution groups contain 32 threads.', incorrect: 'A warp is the 32-thread execution group; occupancy is a separate resource/residency concept.'}
    },
    {
      chapter: 'GPU Memory Hierarchy',
      title: 'Registers, Shared Memory & Caches',
      level: 'Intermediate',
      summary: 'Compare fast on-chip storage by where it lives, who can access it, and how software uses it.',
      points: [
        'Registers are private to a thread; shared memory is explicitly managed and shared by threads in one block.',
        'L1 cache is close to an SM and can serve some accesses to global memory; cache behavior is hardware- and workload-dependent.',
        'Register allocation and shared-memory use consume limited SM resources and affect how much work can reside concurrently.'
      ],
      example: 'thread registers · block shared memory · SM-local L1',
      failure: 'Excessive register use can spill values to local memory, while oversized shared-memory allocations can reduce block residency.',
      decision: 'Keep reusable values on-chip when it pays off, but measure spills, cache behavior, and occupancy on the target workload.',
      insight: 'Fast memory differs in scope and capacity; explicitly managed shared memory is not simply another name for a cache.',
      quiz: {question: 'Which memory is explicitly managed and shared by threads in a block?', options: ['Shared memory', 'A thread’s registers', 'Global device memory'], answer: 0, correct: 'Correct: block threads can explicitly cooperate through shared memory.', incorrect: 'Registers belong to individual threads; shared memory is the block-scoped, explicitly managed store.'}
    },
    {
      chapter: 'GPU Memory Hierarchy',
      title: 'Global Memory, HBM & Data Movement',
      level: 'Intermediate',
      summary: 'Follow data across GPU global memory and caches, and learn why bandwidth depends on access patterns.',
      points: [
        'Global memory is high-capacity off-chip device memory, commonly HBM in data-center GPUs or GDDR in many graphics GPUs.',
        'L2 is shared across the GPU and can reduce repeated trips to global memory when accesses reuse cached data.',
        'Coalesced accesses combine nearby thread requests into fewer memory transactions; unnecessary transfers reduce effective bandwidth.'
      ],
      example: 'HBM/GDDR → L2 → SM-side path → thread data',
      failure: 'Strided or scattered accesses, repeated host-device copies, and cache misses can prevent a kernel from reaching advertised bandwidth.',
      decision: 'Measure bytes transferred and achieved bandwidth, coalesce accesses, reuse data where practical, and avoid unnecessary transfers.',
      insight: 'Memory bandwidth is useful only when the access pattern allows the hardware to move the needed bytes efficiently.',
      quiz: {question: 'Why do coalesced global-memory accesses often help?', options: ['Nearby thread requests can use fewer efficient memory transactions', 'They increase device-memory capacity', 'They guarantee Tensor Core execution'], answer: 0, correct: 'Correct: combining nearby requests can reduce transaction overhead.', incorrect: 'Coalescing concerns how thread memory requests are combined, not capacity or Tensor Core selection.'}
    },
    {
      chapter: 'Compute Capability',
      title: 'Reading Compute Capability',
      level: 'Beginner',
      summary: 'Interpret NVIDIA’s Compute Capability value as a hardware feature version, not as a performance rating.',
      points: [
        'Compute Capability uses a major.minor number to identify hardware features and supported instructions.',
        'Examples in NVIDIA’s current table include A100 at 8.0, RTX 4090 at 8.9, H100 at 9.0, and B200 at 10.0.',
        'Products in a single architecture family can have different values; NVIDIA’s Blackwell lineup spans several Compute Capabilities.'
      ],
      example: 'A100 8.0 · RTX 4090 8.9 · H100 9.0 · B200 10.0',
      failure: 'Inferring a Compute Capability from an architecture codename can select unsupported instructions or miss valid targets.',
      decision: 'Look up the exact GPU model in NVIDIA’s current table and query the device when software needs to select a hardware-specific path.',
      insight: 'Compute Capability helps answer “which hardware features?”—not “how fast?” or “which CUDA Toolkit version?”.',
      quiz: {question: 'What does Compute Capability primarily identify?', options: ['A GPU hardware feature set', 'A benchmark score', 'The installed CUDA Toolkit version'], answer: 0, correct: 'Correct: it identifies hardware features and supported instructions.', incorrect: 'Compute Capability is a hardware feature identifier, not a speed score or Toolkit version.'}
    },
    {
      chapter: 'Compute Capability',
      title: 'Compile Targets & Runtime Compatibility',
      level: 'Intermediate',
      summary: 'Connect device capabilities to compilation targets and runtime checks for deployable CUDA software.',
      points: [
        'CUDA binaries can contain architecture-specific machine code and/or PTX that a compatible driver can JIT compile.',
        'Build targets determine which GPU architectures receive native code; omitting a target can leave a device without a suitable image.',
        'Runtime device queries let applications select supported code paths, but do not replace testing the target driver and toolkit combination.'
      ],
      example: 'GPU query → supported path → compatible kernel image',
      failure: 'A program may build successfully yet fail on a deployed GPU if no compatible cubin or usable PTX is available.',
      decision: 'Set explicit deployment targets, include an appropriate PTX fallback when needed, and test the actual supported GPU and driver matrix.',
      insight: 'Hardware feature support, compiler targets, driver JIT behavior, and toolkit versions are related compatibility layers—not the same version number.',
      quiz: {question: 'Why can PTX help a CUDA application run on a GPU without a matching native binary?', options: ['A compatible driver may JIT-compile PTX for the device', 'PTX removes all hardware feature requirements', 'PTX is device memory that stores kernel results'], answer: 0, correct: 'Correct: a compatible driver can compile PTX for a supported device at runtime.', incorrect: 'PTX can provide a JIT path, but driver and hardware compatibility still matter.'}
    },
    {
      chapter: 'Compute Capability',
      title: 'Inference Runtimes & GPU APIs',
      level: 'Intermediate',
      summary: 'Map popular LLM serving frameworks and inference libraries to the backend APIs and hardware they can actually use.',
      points: [
        'vLLM and SGLang are inference-serving frameworks; TensorRT-LLM is NVIDIA’s inference optimization toolkit and runtime; Ollama and llama.cpp provide local model-running paths; ExLlama V3 is an inference library focused on efficient local, quantized model inference.',
        'The engine or framework does not directly equal a hardware backend. Each project has its own scheduler, model execution path, integrations, and supported device matrix; CUDA, ROCm, Vulkan, OpenVINO, and CPU support varies by project and build.',
        'Metal is Apple’s low-level graphics and compute API, not an LLM serving framework. An inference runtime must implement a Metal path to use Apple GPUs; the diagram shows representative layers, not every framework/backend combination.'
      ],
      example: 'vLLM / SGLang → supported serving path · TensorRT-LLM → NVIDIA path · llama.cpp / Ollama → selected runtime backend · Metal → Apple GPU API',
      failure: 'Support varies by runtime, build, and device. Assuming every engine supports every backend—or treating Metal as a model server—confuses serving software, runtime integrations, low-level APIs, and physical devices.',
      decision: 'Choose the serving or local inference tool first, then verify its current hardware/backend matrix, model support, build options, and driver requirements for the target machine.',
      insight: 'Frameworks schedule requests, inference libraries execute models, backend APIs expose hardware, and the exact supported combination determines the real path.',
      quiz: {question: 'What must be true for an LLM runtime to use an Apple GPU through Metal?', options: ['That runtime must include a compatible Metal integration for the model and device', 'That the model server supports CUDA', 'That every inference framework automatically uses Metal on Apple hardware'], answer: 0, correct: 'Correct: Metal is an API, so a runtime needs an integration that supports the workload and Apple device.', incorrect: 'Metal is not an automatic backend for every program; check whether the chosen runtime provides a compatible Metal path.'}
    },
    {
      chapter: 'Memory Bandwidth & Compute Throughput',
      title: 'Compute-Bound vs Memory-Bound Workloads',
      level: 'Intermediate',
      summary: 'Determine whether arithmetic or data movement is the primary ceiling for a GPU workload.',
      points: [
        'Compute throughput is operations per second for a specific operation and precision; memory bandwidth is bytes transferred per second.',
        'Arithmetic intensity relates useful operations to bytes moved and indicates whether an idealized workload may be compute- or bandwidth-bound.',
        'Launch overhead, occupancy, synchronization, and communication can create other limits beyond the two peak rates.'
      ],
      example: 'operations / bytes moved → arithmetic intensity',
      failure: 'Optimizing arithmetic in a bandwidth-bound kernel—or memory traffic in a compute-bound kernel—may not improve end-to-end time.',
      decision: 'Measure the dominant limit, use appropriate hardware counters, and optimize the measured bottleneck before changing unrelated code.',
      insight: 'The same GPU can be compute-bound on one kernel and memory-bound on another; classify the workload, not the device.',
      quiz: {question: 'A kernel performs 200 GFLOP and moves 100 GB. The GPU has 1 TB/s bandwidth and 60 TFLOP/s peak compute. Which ceiling binds first?', options: ['Bandwidth: 2 TFLOP/s (1 TB/s × 2 FLOP/byte)', 'Compute: 60 TFLOP/s, because the peak is larger', 'Neither ceiling applies because the GPU model is unknown'], answer: 0, correct: 'Correct: 200 GFLOP ÷ 100 GB = 2 FLOP/byte; bandwidth × intensity gives 2 TFLOP/s, below the 60 TFLOP/s compute peak.', incorrect: 'First calculate intensity: 200 GFLOP ÷ 100 GB = 2 FLOP/byte. Then 1 TB/s × 2 FLOP/byte = 2 TFLOP/s, below the compute peak.'}
    },
    {
      chapter: 'Memory Bandwidth & Compute Throughput',
      title: 'Roofline: Bandwidth & Compute Ceilings',
      level: 'Intermediate',
      summary: 'Use the Roofline model to visualize the performance ceiling imposed by bandwidth and peak compute.',
      points: [
        'The bandwidth roof rises with arithmetic intensity: bandwidth × operations per byte.',
        'Peak compute forms a horizontal ceiling; the intersection with the bandwidth roof is the ridge point.',
        'The idealized bound is the lower of the compute peak and bandwidth-scaled arithmetic intensity; real kernels may run below both.'
      ],
      example: 'ideal ceiling = min(peak operations/s, bandwidth × operations/byte)',
      failure: 'Treating the roofline bound as a speed prediction ignores utilization, instruction mix, dependencies, synchronization, and launch overhead.',
      decision: 'Place measured arithmetic intensity and achieved throughput on the roofline, then improve data reuse or compute efficiency based on the gap.',
      insight: 'A roofline is a diagnostic bound: it shows which resource ceiling matters, not the exact performance a kernel will achieve.',
      quiz: {question: 'At 1 TB/s bandwidth and 10 FLOP/byte arithmetic intensity, with 60 TFLOP/s peak compute, what is the ideal Roofline ceiling?', options: ['10 TFLOP/s: bandwidth × intensity is below the compute peak', '60 TFLOP/s: peak compute always sets the bound', '70 TFLOP/s: add the bandwidth and compute ceilings'], answer: 0, correct: 'Correct: 1 TB/s × 10 FLOP/byte = 10 TFLOP/s, which is lower than the 60 TFLOP/s compute peak.', incorrect: 'Multiply bandwidth by arithmetic intensity: 1 TB/s × 10 FLOP/byte = 10 TFLOP/s. The Roofline ceiling is the lower of that and 60 TFLOP/s.'}
    }
  ],
  glossary: {
    'GPU Architectures: Ampere, Ada, Hopper & Blackwell': [
      ['SM (Streaming Multiprocessor)', 'A GPU compute unit that hosts blocks and schedules warps.'],
      ['Architecture family', 'A generation-level design grouping; exact features still depend on the GPU model.'],
      ['MIG', 'Multi-Instance GPU, which partitions supported data-center GPUs into isolated instances.']
    ],
    'CUDA Cores & Tensor Cores': [
      ['CUDA Core', 'A general-purpose arithmetic execution lane within the GPU.'],
      ['Tensor Core', 'Specialized hardware for supported matrix multiply-accumulate operations.'],
      ['Precision', 'The numeric format used to represent values and compute results.']
    ],
    'SMs, Warps & Threads': [
      ['Thread block', 'A cooperating group of CUDA threads scheduled on one SM while resident.'],
      ['Warp', 'A group of 32 threads scheduled together on NVIDIA GPUs.'],
      ['Occupancy', 'The proportion of an SM’s maximum possible warps that are resident.']
    ],
    'GPU Memory Hierarchy': [
      ['Register', 'Fast storage private to a single thread.'],
      ['Shared memory', 'Explicitly managed on-chip storage shared within a thread block.'],
      ['Coalescing', 'Combining nearby thread memory requests into fewer transactions.']
    ],
    'Compute Capability': [
      ['Compute Capability', 'A major.minor identifier for a GPU’s hardware features and instructions.'],
      ['PTX', 'CUDA’s virtual instruction set, which a compatible driver may JIT compile.'],
      ['JIT', 'Just-in-time compilation performed at runtime.'],
      ['Serving framework', 'Software that accepts inference requests and coordinates model execution, scheduling, and responses.'],
      ['Metal', 'Apple’s graphics and compute API; an inference runtime may use it to run work on Apple GPUs.']
    ],
    'Memory Bandwidth & Compute Throughput': [
      ['Arithmetic intensity', 'Useful operations performed per byte transferred.'],
      ['Roofline', 'A model that bounds performance by compute throughput and memory bandwidth.'],
      ['Ridge point', 'The arithmetic intensity where the Roofline shifts from bandwidth-bound to compute-bound.']
    ]
  },
  sources: {
    'GPU Architectures: Ampere, Ada, Hopper & Blackwell': [
      {title: 'NVIDIA Ampere Architecture In-Depth', url: 'https://developer.nvidia.com/blog/nvidia-ampere-architecture-in-depth/'},
      {title: 'NVIDIA Ada Architecture', url: 'https://www.nvidia.com/en-us/technologies/ada-architecture/'},
      {title: 'NVIDIA Hopper Architecture In-Depth', url: 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/'},
      {title: 'NVIDIA Blackwell Architecture', url: 'https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/'}
    ],
    'CUDA Cores & Tensor Cores': [
      {title: 'CUDA Programming Guide', url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/index.html'}
    ],
    'SMs, Warps & Threads': [
      {title: 'CUDA Programming Guide', url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/index.html'}
    ],
    'GPU Memory Hierarchy': [
      {title: 'CUDA Programming Guide', url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/index.html'}
    ],
    'Compute Capability': [
      {title: 'CUDA GPU Compute Capability', url: 'https://developer.nvidia.com/cuda/gpus'},
      {title: 'CUDA Programming Guide', url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/index.html'},
      {title: 'Ollama Hardware Support', url: 'https://docs.ollama.com/gpu'},
      {title: 'llama.cpp Build & Backend Guide', url: 'https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md'},
      {title: 'vLLM Documentation', url: 'https://docs.vllm.ai/en/latest/'},
      {title: 'SGLang Documentation', url: 'https://docs.sglang.io/'},
      {title: 'NVIDIA TensorRT-LLM Documentation', url: 'https://nvidia.github.io/TensorRT-LLM/'},
      {title: 'ExLlama V3', url: 'https://github.com/turboderp-org/exllamav3'},
      {title: 'Apple Metal', url: 'https://developer.apple.com/metal/'}
    ],
    'Memory Bandwidth & Compute Throughput': [
      {title: 'CUDA C++ Best Practices Guide', url: 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/'},
      {title: 'Roofline: An Insightful Visual Performance Model', url: 'https://doi.org/10.1145/1498765.1498785'}
    ]
  }
};

function gpuQuizPresentation(quiz, random = Math.random) {
  const choices = quiz.options.map((text, index) => ({text, correct: index === quiz.answer}));
  for (let index = choices.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [choices[index], choices[swapIndex]] = [choices[swapIndex], choices[index]];
  }
  return {
    options: choices.map(choice => choice.text),
    answer: choices.findIndex(choice => choice.correct)
  };
}

function gpuLessonStepData(lesson) {
  const heading = text => {
    const words = text.trim().split(/\s+/);
    return words.length > 7 ? `${words.slice(0, 7).join(' ').replace(/[.,;:]$/, '')}…` : text;
  };
  return [
    {label: 'Overview', title: lesson.title, body: lesson.summary},
    ...lesson.points.map((body, index) => ({label: `Concept ${index + 1}`, title: heading(body), body})),
    {label: 'Example', title: 'Worked example', body: lesson.example},
    {label: 'Failure', title: 'Failure mode', body: lesson.failure},
    {label: 'Decision', title: 'Design decision', body: lesson.decision},
    {label: 'Quick check', title: 'Check your understanding', body: lesson.quiz.question, quiz: true}
  ];
}
