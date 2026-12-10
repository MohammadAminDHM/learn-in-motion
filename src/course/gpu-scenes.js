const gpuScenes = {
  'Inside a GPU Architecture': {
    pattern: 'gpuPackage', failureTarget: 3,
    nodes: [
      ['GPU PACKAGE', 'gpu-card', 'A physical GPU package combines compute, memory interfaces, and supporting structures.'],
      ['SM ARRAY', 'gpu-sm', 'Many Streaming Multiprocessors provide the GPU’s parallel execution capacity.'],
      ['MEMORY', 'gpu-memory', 'HBM or GDDR device memory stores large working sets outside the SMs.'],
      ['INTERCONNECT', 'gpu-bandwidth', 'Memory and GPU-to-GPU links move data between compute and storage.'],
      ['GPU MODEL', 'gpu-die', 'The exact model determines the balance of SMs, memory, and supported features.']
    ]
  },
  'Ampere, Ada, Hopper & Blackwell': {
    pattern: 'gpuTimeline', failureTarget: 4,
    nodes: [
      ['AMPERE', 'gpu-card', 'A100 is an Ampere data-center GPU with third-generation Tensor Cores and MIG support.'],
      ['ADA', 'gpu-card', 'Ada products include fourth-generation Tensor Cores; the exact GPU model defines its features.'],
      ['HOPPER', 'gpu-card', 'H100 is a Hopper GPU with FP8 Tensor Core support and a Tensor Memory Accelerator.'],
      ['BLACKWELL', 'gpu-card', 'Blackwell adds fifth-generation Tensor Cores and supported FP4 paths.'],
      ['PRODUCT VARIANTS', 'gpu-die', 'Products in one architecture family may have different Compute Capabilities and specifications.']
    ]
  },
  'CUDA Cores: General-Purpose GPU Execution': {
    pattern: 'gpuDispatch', failureTarget: 3,
    nodes: [
      ['THREAD INSTRUCTION', 'gpu-thread', 'A CUDA thread executes its instruction using the GPU’s scheduled execution resources.'],
      ['CUDA CORE A', 'gpu-cuda-core', 'A CUDA arithmetic lane executes its share of a warp instruction.'],
      ['CUDA CORE B', 'gpu-cuda-core', 'Other CUDA lanes execute parallel work from the same or another resident warp.'],
      ['WARP SCHEDULER', 'gpu-warp', 'The SM scheduler selects ready warps to issue when dependencies permit.'],
      ['RESULTS', 'gpu-die', 'Useful throughput depends on active lanes, instruction mix, and data availability.']
    ]
  },
  'Tensor Cores: Matrix Operations & Precision': {
    pattern: 'gpuTiles', failureTarget: 2,
    nodes: [
      ['INPUT MATRICES', 'gpu-registers', 'Matrix tiles are loaded and arranged in a format supported by the chosen kernel.'],
      ['TILE A', 'gpu-memory', 'One input tile supplies matrix operands.'],
      ['TILE B', 'gpu-memory', 'The second input tile supplies matching operands for matrix multiplication.'],
      ['TENSOR CORE', 'gpu-tensor-core', 'Tensor Cores perform supported matrix multiply-accumulate operations.'],
      ['ACCUMULATOR', 'gpu-registers', 'Partial products accumulate into output values with precision determined by the operation.']
    ]
  },
  'From Grid to SM': {
    pattern: 'gpuGrid', failureTarget: 3,
    nodes: [
      ['KERNEL GRID', 'gpu-grid', 'A kernel launch defines a grid of thread blocks.'],
      ['BLOCK 0', 'gpu-thread', 'The first block is an independently schedulable unit of work.'],
      ['BLOCK 1', 'gpu-thread', 'Another block can be scheduled independently when resources are available.'],
      ['BLOCK SCHEDULER', 'gpu-sm', 'The GPU assigns resident blocks to available Streaming Multiprocessors.'],
      ['SM ARRAY', 'gpu-package', 'The GPU contains many SMs that can execute different blocks in parallel.']
    ]
  },
  'Warps, Threads & Occupancy': {
    pattern: 'gpuWarp', failureTarget: 3,
    nodes: [
      ['THREAD BLOCK', 'gpu-grid', 'A block groups cooperating threads and is placed on one SM.'],
      ['WARP · 32 THREADS', 'gpu-warp', 'NVIDIA schedules threads in groups of 32 called warps.'],
      ['ACTIVE LANES', 'gpu-thread', 'Lanes that follow the active branch perform useful work.'],
      ['INACTIVE LANES', 'gpu-thread', 'Divergent branches can leave some lanes inactive for an instruction path.'],
      ['SM RESIDENCY', 'gpu-sm', 'Registers and shared memory constrain how many warps and blocks can reside on an SM.']
    ]
  },
  'Registers, Shared Memory & Caches': {
    pattern: 'gpuOnChip', failureTarget: 1,
    nodes: [
      ['SM', 'gpu-sm', 'An SM owns the local resources used by its resident blocks and warps.'],
      ['REGISTERS', 'gpu-registers', 'Registers hold values private to each thread.'],
      ['SHARED MEMORY', 'gpu-shared-memory', 'Shared memory is explicitly managed storage visible to threads in one block.'],
      ['L1 CACHE', 'gpu-cache', 'L1 is a nearby cache whose behavior and configuration depend on the GPU and access pattern.'],
      ['RESOURCE USE', 'gpu-die', 'Register and shared-memory allocation affect block residency and can cause spills or lower occupancy.']
    ]
  },
  'Global Memory, HBM & Data Movement': {
    pattern: 'gpuMemoryPath', failureTarget: 1,
    nodes: [
      ['HBM / GDDR', 'gpu-memory', 'Off-chip global memory stores the GPU’s large working set.'],
      ['MEMORY CONTROLLER', 'gpu-bandwidth', 'Memory controllers schedule requests across available memory channels.'],
      ['L2 CACHE', 'gpu-cache', 'L2 is shared across the GPU and can serve reused data.'],
      ['SM REQUESTS', 'gpu-sm', 'Threads on SMs request data through the cache and memory system.'],
      ['COALESCED TRANSACTIONS', 'gpu-thread', 'Nearby thread accesses can combine into efficient memory transactions.']
    ]
  },
  'Reading Compute Capability': {
    pattern: 'gpuCapabilityMap', failureTarget: 1,
    nodes: [
      ['A100 MODEL', 'gpu-card', 'The exact A100 model maps to Compute Capability 8.0.'],
      ['CC 8.0', 'gpu-cc', 'The major.minor value identifies hardware features and supported instructions.'],
      ['H100 MODEL', 'gpu-card', 'The exact H100 model maps to Compute Capability 9.0.'],
      ['CC 9.0', 'gpu-cc', 'Different values can support different architecture features and instruction sets.'],
      ['FEATURE CHECK', 'gpu-die', 'Look up the actual GPU model instead of guessing from its architecture codename.']
    ]
  },
  'Compile Targets & Runtime Compatibility': {
    pattern: 'gpuRuntimeGate', failureTarget: 3,
    nodes: [
      ['CUDA SOURCE', 'gpu-compile', 'CUDA source is compiled into code for one or more target architectures.'],
      ['NATIVE CODE', 'gpu-compile', 'Architecture-specific machine code runs directly on compatible devices.'],
      ['PTX', 'gpu-compile', 'PTX can be JIT compiled by a compatible driver for a supported device.'],
      ['DRIVER / RUNTIME', 'gpu-die', 'Driver and runtime compatibility determine whether a suitable image can load.'],
      ['GPU KERNEL', 'gpu-sm', 'The application selects a kernel image and feature path the deployed GPU can execute.']
    ]
  },
  'Inference Runtimes & GPU APIs': {
    pattern: 'gpuInferenceEcosystem', failureTarget: 5,
    nodes: [
      ['vLLM / SGLANG', 'gpu-warp', 'Inference-serving frameworks that receive requests, schedule model execution, and provide serving interfaces; supported hardware paths vary.'],
      ['TENSORRT-LLM', 'gpu-die', 'NVIDIA’s LLM inference optimization toolkit and runtime, designed for NVIDIA GPU deployments.'],
      ['OLLAMA / LLAMA.CPP', 'gpu-compile', 'Popular local inference and serving paths. Ollama and direct llama.cpp are related in parts of their runner stack, but their integrations and backend availability are not identical.'],
      ['EXLLAMA V3', 'gpu-compile', 'An inference library focused on local quantized LLM inference and GPU-efficient execution; it is not a general cross-vendor API.'],
      ['RUNTIME-SPECIFIC SUPPORT', 'gpu-cc', 'Each framework or library needs its own compatible integration. These paths are examples, not a claim that every engine supports every backend.'],
      ['CUDA / ROCm / VULKAN', 'gpu-bandwidth', 'Different GPU software/API paths with different vendor and runtime support; compiled support and driver compatibility still matter.'],
      ['METAL API · OPENVINO · CPU', 'gpu-compile', 'Metal is Apple’s graphics and compute API, not an LLM engine. OpenVINO and CPU are also runtime-specific execution paths.'],
      ['SUPPORTED DEVICES', 'gpu-package', 'Only devices supported by the selected engine, backend integration, model operations, and installed driver can run the workload.']
    ]
  },
  'Compute-Bound vs Memory-Bound Workloads': {
    pattern: 'gpuBottleneck', failureTarget: 2,
    nodes: [
      ['KERNEL', 'gpu-die', 'The workload performs arithmetic and transfers data.'],
      ['ARITHMETIC INTENSITY', 'gpu-thread', 'Operations per byte moved help classify the workload’s likely limit.'],
      ['MEMORY CEILING', 'gpu-memory', 'Bandwidth bounds work that must move many bytes for each operation.'],
      ['COMPUTE CEILING', 'gpu-cuda-core', 'Arithmetic throughput bounds work that performs enough operations per byte.'],
      ['MEASURED BOTTLENECK', 'gpu-roofline', 'Profiling determines which ceiling constrains this particular workload.']
    ]
  },
  'Roofline: Bandwidth & Compute Ceilings': {
    pattern: 'gpuRoofline', failureTarget: 4,
    nodes: [
      ['ARITHMETIC INTENSITY', 'gpu-thread', 'The horizontal position represents operations performed per byte transferred.'],
      ['BANDWIDTH ROOF', 'gpu-bandwidth', 'At low intensity, bandwidth limits achievable operations per second.'],
      ['RIDGE POINT', 'gpu-roofline', 'The intersection marks the intensity where the idealized bottleneck shifts.'],
      ['COMPUTE ROOF', 'gpu-cuda-core', 'At high intensity, peak compute throughput forms the horizontal ceiling.'],
      ['KERNEL POINT', 'gpu-die', 'Measured throughput below the roof reveals utilization or other bottlenecks.']
    ]
  }
};
